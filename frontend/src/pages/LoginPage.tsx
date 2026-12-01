/*
  Signing in with a qStored account happens on the sign-in page every qStored app uses (account.qstored.org/sign-in),
  with an email link, a password or Microsoft. This page sends people there, and they come back to their events
  signed in. Back here still signed out, it offers it rather than going round again.
*/
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { AppHeader } from "../components/AppHeader";
import { forwardOldLink, goSignIn, justTriedSignIn } from "../shared/account";

const backTo = () => `${location.origin}/events`;

export function LoginPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [offer, setOffer] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (forwardOldLink()) return;
    if (user) navigate("/events", { replace: true });
    else if (justTriedSignIn()) setOffer(true);
    else goSignIn(backTo());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="home-page">
      <AppHeader />
      <section className="card auth-card">
        <h1>Sign in</h1>
        {offer ? (
          <>
            <p className="muted">One qStored account keeps your events and Race Patrols on any device.</p>
            <button type="button" onClick={() => goSignIn(backTo())}>
              Sign in
            </button>
          </>
        ) : (
          <p className="muted" role="status">
            Signing in…
          </p>
        )}
      </section>
    </main>
  );
}
