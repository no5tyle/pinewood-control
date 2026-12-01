/* qstored-shared 242bd71 · qs-session.mjs · sha256:62627371377c196e · a copy: change it in no5tyle/qstored-shared, then run its scripts/sync.mjs */
// @ts-nocheck
/*
 * The qStored sign-in, for every qStored app: who's signed in, a token the API accepts, and the way to sign in.
 *
 * Signing in happens in one place, the account site's sign-in page (account.qstored.org/sign-in): an app sends the
 * person there with the address to come back to, and they come back signed in. One sign-in serves every qStored site:
 * it's kept in a cookie on qstored.org, which each site can read ({ uid, email, refreshToken }), and each makes its
 * own short-lived token from it with Firebase Authentication's REST API (so no outside script is loaded). Signing out
 * anywhere signs out everywhere. Locally (not on qstored.org) the cookie is the host's own, which every port shares.
 *
 *   const auth = qsSession.createSession({ prefix: 'qstored.gear', firebaseApiKey, authEmulatorHost, signInPage });
 *   auth.sync();                 // take up the shared sign-in (on opening, when the tab is shown again)
 *   auth.current()               // { uid, email, … } or null
 *   await auth.idToken()         // for the API's Authorization header; throws { code: 'not_signed_in' }
 *   auth.signIn()                // off to the sign-in page, coming back here
 *   auth.signOut()               // here and on every qStored site
 *   auth.onChange(() => …)       // someone else is signed in, or no one
 *
 * The account site's sign-in page also uses set() and its own Firebase calls (link, password, Microsoft).
 *
 * This is no5tyle/qstored-shared's src/qs-session.js. Each app has a copy, made by that repo's scripts/sync.js:
 * change it there.
 */

const SHARED_COOKIE = 'qstored_session';
const SHARED_DAYS = 90;   // signed out after this long without opening any qStored site
const SIGN_IN_PAGE = 'https://account.qstored.org/sign-in';

/** An error with a message that can be shown as is, and a code ('not_signed_in', or Firebase's). */
class QsAuthError extends Error {
  constructor(message, code = '') { super(message); this.name = 'QsAuthError'; this.code = code; }
}

/** Whether `url` is somewhere the sign-in page may send someone back to: a qStored site, or this computer. */
function isReturnAddress(url) {
  let u;
  try { u = new URL(url); } catch { return false; }
  if (u.username || u.password) return false;
  if (u.protocol === 'https:' && /(^|\.)qstored\.org$/.test(u.hostname)) return true;
  return u.protocol === 'http:' && (u.hostname === 'localhost' || u.hostname === '127.0.0.1');
}

function createSession({ prefix, firebaseApiKey = '', authEmulatorHost = '', signInPage = SIGN_IN_PAGE } = {}) {
  if (!prefix) throw new Error('createSession needs a prefix, e.g. "qstored.gear"');
  const KEY = `${prefix}.session`;
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } },
    set(v) { try { if (v == null) localStorage.removeItem(KEY); else localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* this visit only */ } },
  };
  let session = store.get();
  let refreshing = null;
  const listeners = new Set();

  /** This site's own copy; listeners hear when it's a different person (or none). */
  function keep(next) {
    const changed = (next?.uid ?? null) !== (session?.uid ?? null);
    session = next;
    store.set(next);
    if (changed) listeners.forEach((l) => { try { l(session); } catch (err) { console.error(err); } });
  }

  /* -------- the cookie every qStored site reads */

  function attrs() {
    const domain = /(^|\.)qstored\.org$/.test(location.hostname) ? '; Domain=qstored.org' : '';
    return `; Path=/; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}${domain}`;
  }
  function readShared() {
    const m = document.cookie.match(/(?:^|;\s*)qstored_session=([^;]*)/);
    if (!m) return null;
    try {
      const v = JSON.parse(decodeURIComponent(m[1]));
      return v && typeof v.uid === 'string' && typeof v.refreshToken === 'string' ? v : null;
    } catch { return null; }
  }
  function writeShared(s) {
    const value = encodeURIComponent(JSON.stringify({ uid: s.uid, email: s.email, refreshToken: s.refreshToken }));
    document.cookie = `${SHARED_COOKIE}=${value}; Max-Age=${SHARED_DAYS * 86400}${attrs()}`;
  }
  function clearShared() { document.cookie = `${SHARED_COOKIE}=; Max-Age=0${attrs()}`; }

  /** Signs in (or out, with null) here and on every qStored site. */
  function set(next) {
    const shared = next ? { ...next, shared: true } : null;
    // The cookie first: a listener may call the API, which syncs from it
    if (shared) writeShared(shared); else clearShared();
    keep(shared);
  }

  /**
   * Brings this site's sign-in into line with the shared one. Answers 'same', 'out' (signed out on another site)
   * or 'in' (signed in on another site, maybe as someone else).
   */
  function sync() {
    const shared = readShared();
    if (!shared) {
      if (session?.shared) { keep(null); return 'out'; }
      if (session) set(session);   // signed in here before sign-ins were shared: share it
      return 'same';
    }
    if (session?.uid === shared.uid) {
      if (session.refreshToken !== shared.refreshToken || !session.shared) keep({ ...session, refreshToken: shared.refreshToken, shared: true });
      return 'same';
    }
    keep({ uid: shared.uid, email: shared.email || '', refreshToken: shared.refreshToken, idToken: '', expiresAt: 0, shared: true });
    return 'in';
  }

  /* -------- tokens */

  async function refresh() {
    const base = authEmulatorHost ? `http://${authEmulatorHost}/securetoken.googleapis.com` : 'https://securetoken.googleapis.com';
    let res;
    try {
      res = await fetch(`${base}/v1/token?key=${encodeURIComponent(firebaseApiKey)}`, {
        method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: session.refreshToken }).toString(),
      });
    } catch { throw new QsAuthError("Can't reach the sign-in service. Check your connection.", 'offline'); }
    const json = await res.json().catch(() => ({}));
    if (res.status >= 500) throw new QsAuthError("The sign-in service isn't answering. Try again in a moment.", 'offline');
    if (!res.ok) {
      set(null);   // Firebase refused it: signed out here and on every qStored site
      throw new QsAuthError('Your sign-in has ended. Please sign in again.', 'not_signed_in');
    }
    set({ ...session, idToken: json.id_token, refreshToken: json.refresh_token, expiresAt: Date.now() + (+json.expires_in || 3600) * 1000 });
  }

  /** A token the API accepts, renewed when it's about to run out (or now, with force). */
  async function idToken(force = false) {
    sync();
    if (!session) throw new QsAuthError('Please sign in.', 'not_signed_in');
    if (!force && session.idToken && session.expiresAt - Date.now() > 60000) return session.idToken;
    refreshing ||= refresh().finally(() => { refreshing = null; });
    await refreshing;
    if (!session) throw new QsAuthError('Please sign in.', 'not_signed_in');
    return session.idToken;
  }

  /** The sign-in page's address, coming back to `returnTo` (this page, by default). */
  function signInAddress(returnTo = location.href) {
    const u = new URL(signInPage);
    u.searchParams.set('return', returnTo);
    return u.toString();
  }

  return {
    current: () => session,
    signedIn: () => !!session,
    sync,
    set,
    idToken,
    signOut: () => set(null),
    signInAddress,
    signIn: (returnTo) => location.assign(signInAddress(returnTo)),
    onChange(listener) { listeners.add(listener); return () => listeners.delete(listener); },
  };
}

export { createSession, isReturnAddress, QsAuthError };
