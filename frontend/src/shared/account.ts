/*
  Who's signed in, and their token for the API. Signing in happens on the account site's sign-in page
  (account.qstored.org/sign-in), which every qStored app sends people to and which brings them back signed in; the
  sign-in itself, shared with every qStored site, is qstored-shared's session (shared/qs-session.js, a copy).

  Settings (Vite environment variables, at build time):
  - VITE_FIREBASE_API_KEY: the qStored Firebase project's web API key
  - VITE_AUTH_EMULATOR_HOST: the Auth emulator's host:port, for local runs
  - VITE_SIGN_IN_PAGE: the sign-in page, for local runs (the account site's local copy: http://localhost:8767/sign-in)
*/
import { createSession, type QsSessionData } from './qs-session.js';

const apiKey = (import.meta.env.VITE_FIREBASE_API_KEY as string | undefined) ?? "";
const emulatorHost = (import.meta.env.VITE_AUTH_EMULATOR_HOST as string | undefined) ?? "";
const signInPage = (import.meta.env.VITE_SIGN_IN_PAGE as string | undefined) ?? "";

export type Session = QsSessionData;

const auth = createSession({ prefix: "qstored.pinewood", firebaseApiKey: apiKey, authEmulatorHost: emulatorHost, ...(signInPage ? { signInPage } : {}) });

/** Called whenever someone signs in or out. Gives a function to stop. */
export function onSessionChange(listener: () => void) {
  const stop = auth.onChange(() => listener());
  return () => void stop();
}

export const currentSession = () => auth.current();

/** Brings this site's sign-in into line with the shared one (signed in or out on another qStored site). */
export function syncShared() {
  auth.sync();
}

syncShared();
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") syncShared();
});
// Signed in or out in another tab
window.addEventListener("storage", (e) => {
  if (e.key === "qstored.pinewood.session") syncShared();
});

export function signOut() {
  auth.signOut();
}

/** A token the API will accept, renewed when it's about to run out. Null when not signed in. */
export async function idToken(force = false): Promise<string | null> {
  try {
    return await auth.idToken(force);
  } catch (err) {
    // Couldn't reach Firebase: still signed in, with the token there is; refused: signed out everywhere
    return (err as { code?: string }).code === "offline" ? (auth.current()?.idToken ?? null) : null;
  }
}

/*
  Off to the sign-in page, coming back to `returnTo`. Once only: back here still signed out (the sign-in was left, or
  didn't take), the page offers it again instead of going round and round.
*/
const TRIED_KEY = "qstored.pinewood.signInTried";
export function goSignIn(returnTo = location.href) {
  try { sessionStorage.setItem(TRIED_KEY, String(Date.now())); } catch { /* fine */ }
  auth.signIn(returnTo);
}
export function justTriedSignIn() {
  let at = 0;
  try { at = Number(sessionStorage.getItem(TRIED_KEY)) || 0; sessionStorage.removeItem(TRIED_KEY); } catch { /* fine */ }
  return Date.now() - at < 5 * 60 * 1000;
}

/** A sign-in link emailed by this site before signing in moved to the account site: its sign-in page finishes it. */
export function forwardOldLink(): boolean {
  const query = new URLSearchParams(location.search);
  if (query.get("mode") !== "signIn" || !query.get("oobCode")) return false;
  const to = new URL(auth.signInAddress(`${location.origin}/`));
  to.searchParams.set("mode", "signIn");
  to.searchParams.set("oobCode", query.get("oobCode")!);
  location.replace(to.toString());
  return true;
}
