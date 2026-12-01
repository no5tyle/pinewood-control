/* qstored-shared 242bd71 · qs-session.d.ts · sha256:a951192a3a621664 · a copy: change it in no5tyle/qstored-shared, then run its scripts/sync.mjs */
/** The qStored sign-in (src/qs-session.js). */
export interface QsSessionData { uid: string; email: string; idToken: string; refreshToken: string; expiresAt: number; shared?: boolean }
export interface QsSession {
  current(): QsSessionData | null;
  signedIn(): boolean;
  /** Takes up the shared sign-in: 'same', 'out' (signed out on another site) or 'in' (signed in on another site). */
  sync(): 'same' | 'in' | 'out';
  /** Signs in (or out, with null) here and on every qStored site. */
  set(next: QsSessionData | null): void;
  /** A token the API accepts. Throws a QsAuthError, code 'not_signed_in' or 'offline'. */
  idToken(force?: boolean): Promise<string>;
  signOut(): void;
  signInAddress(returnTo?: string): string;
  signIn(returnTo?: string): void;
  onChange(listener: (session: QsSessionData | null) => void): () => boolean;
}
export class QsAuthError extends Error { code: string; constructor(message: string, code?: string) }
export function createSession(options: { prefix: string; firebaseApiKey?: string; authEmulatorHost?: string; signInPage?: string }): QsSession;
export function isReturnAddress(url: string): boolean;
