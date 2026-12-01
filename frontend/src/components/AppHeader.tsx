import { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { BackendStatusBanner } from "./BackendStatusBanner";
import { quickStartOpenEventName } from "../shared/events";

function LinkIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M10.59 13.41a1 1 0 0 1 0-1.41l3.3-3.3a3 3 0 0 1 4.24 4.24l-2.83 2.83a3.5 3.5 0 0 1-4.95 0 1 1 0 1 1 1.41-1.41 1.5 1.5 0 0 0 2.12 0l2.83-2.83a1 1 0 1 0-1.41-1.41l-3.3 3.3a1 1 0 0 1-1.41 0Z"
      />
      <path
        fill="currentColor"
        d="M13.41 10.59a1 1 0 0 1 0 1.41l-3.3 3.3a3 3 0 0 1-4.24-4.24l2.83-2.83a3.5 3.5 0 0 1 4.95 0 1 1 0 0 1-1.41 1.41 1.5 1.5 0 0 0-2.12 0L7.29 11.5a1 1 0 1 0 1.41 1.41l3.3-3.3a1 1 0 0 1 1.41 0Z"
      />
    </svg>
  );
}

function HelpIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2a10 10 0 1 0 .001 20.001A10 10 0 0 0 12 2Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Zm0-5a1.25 1.25 0 1 0 0 2.5A1.25 1.25 0 0 0 12 15Zm0-10a4 4 0 0 0-4 4 1 1 0 1 0 2 0 2 2 0 1 1 3.2 1.6c-.87.65-1.2 1.17-1.2 2.4a1 1 0 1 0 2 0c0-.63.14-.88.8-1.38A4 4 0 0 0 12 5Z"
      />
    </svg>
  );
}

function TrophyIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M6 2h12v2h3v4c0 3.3-2.7 6-6 6h-.2A6.02 6.02 0 0 1 13 15.66V18h4v2H7v-2h4v-2.34A6.02 6.02 0 0 1 9.2 14H9c-3.3 0-6-2.7-6-6V4h3V2Zm2 2v7c0 2.2 1.8 4 4 4s4-1.8 4-4V4H8Zm11 2h-1v5.1c1.2-.6 2-1.9 2-3.4V6ZM6 11.1V6H5v1.7c0 1.5.8 2.8 2 3.4Z"
      />
    </svg>
  );
}

function SetupsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M4 6h9.2a3 3 0 0 1 5.6 0H20a1 1 0 1 1 0 2h-1.2a3 3 0 0 1-5.6 0H4a1 1 0 0 1 0-2Zm12 1a1 1 0 1 0 0 .01V7ZM4 16h1.2a3 3 0 0 1 5.6 0H20a1 1 0 1 1 0 2h-9.2a3 3 0 0 1-5.6 0H4a1 1 0 1 1 0-2Zm4 1a1 1 0 1 0 0 .01V17Z"
      />
    </svg>
  );
}

function PatrolIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M16 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0Zm-6 0a2 2 0 1 1 4 0 2 2 0 0 1-4 0Zm12 9a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1c0-3.3 2.7-6 6-6h8c3.3 0 6 2.7 6 6Zm-2-1a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4h16Z"
      />
    </svg>
  );
}

/** The app's mark: the car from the favicon on a navy tile, as no5tyle's other apps have */
function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 512 512" aria-hidden="true">
      <rect width="512" height="512" rx="120" fill="#004225" />
      <g transform="translate(51 51) scale(.8)">
        <path
          fill="#fff"
          d="M408.29 262.879a35.125 35.125 0 1 0 35.125 35.125 35.17 35.17 0 0 0-35.125-35.125zm0 62.873a27.736 27.736 0 1 1 27.736-27.737 27.736 27.736 0 0 1-27.736 27.748zm8.876-27.737a8.876 8.876 0 1 1-8.876-8.875 8.876 8.876 0 0 1 8.876 8.875zm-265.538 0a35.125 35.125 0 1 0-35.126 35.126 35.17 35.17 0 0 0 35.126-35.126zm-35.126 27.737a27.736 27.736 0 1 1 27.737-27.737 27.736 27.736 0 0 1-27.737 27.748zm345.452-21.823a53.997 53.997 0 1 0-107.617-5.925 53.665 53.665 0 0 0 5.447 23.61H165.008a53.986 53.986 0 1 0-101.849-15.211C37.542 295.64 21 278.033 21 250.186c0-28.846 86.87-69.418 142.122-71.327v34.094a24.83 24.83 0 0 0 24.83 24.83h47.517a24.774 24.774 0 0 0 24.409-20.758s-1.62-21.668-6.813-25.518l3.407-2.54 24.474 28.08h94.104c63.994-.022 115.95 23.42 115.95 52.266 0 13.314-10.973 25.396-29.046 34.616zm-336.576-5.925a8.876 8.876 0 1 1-8.876-8.876 8.876 8.876 0 0 1 8.876 8.887z"
        />
      </g>
    </svg>
  );
}

/*
  The bar across the top of every page: qs-frame (public/qs-frame.js), the top bar every qStored app shares, with
  Pinewood Control's own pages in it. On a computer the pages are in the bar; on a phone, and on the kiosk, they're
  in the profile menu (signed out, the two pages anyone can use stay in the bar, as icons). On the kiosk (onRelink
  given) it shrinks to a small glass capsule in the corner, out of the way of the big screen.
*/
/** The commit this copy was built from (set when it's deployed), at the foot of the menu */
const VERSION = ((import.meta.env.VITE_VERSION as string | undefined) ?? "").slice(0, 7);

type Frame = HTMLElement & { user: unknown; menuItems: unknown[] };

const ICON = {
  events: "M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4a3 3 0 0 0 3 3M17 6h3a3 3 0 0 1-3 3",
  patrols: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM17 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM3 20a6 6 0 0 1 12 0M15 20a4 4 0 0 1 6-3.5",
  setups: "M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0",
  help: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01",
};

export function AppHeader({ onRelink }: { onRelink?: () => void }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const kiosk = Boolean(onRelink);
  const frameRef = useRef<Frame | null>(null);
  const narrow = useNarrow();

  const openHelp = () => window.dispatchEvent(new Event(quickStartOpenEventName));

  // Who's signed in, and, on a phone or the kiosk, the pages in the profile menu
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    frame.user = user ? { name: user.name || "", email: user.email } : null;
    frame.menuItems =
      user && (narrow || kiosk)
        ? [
            { label: "Events", icon: ICON.events, onSelect: () => navigate("/events") },
            { label: "Patrols", icon: ICON.patrols, onSelect: () => navigate("/patrols") },
            { label: "Setups", icon: ICON.setups, onSelect: () => navigate("/setups") },
            { label: "Help", icon: ICON.help, onSelect: openHelp },
          ]
        : [];
  }, [user, narrow, kiosk, navigate]);

  // Its Sign in, Sign out, and the name (to the start page, without leaving the app)
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const signIn = () => navigate("/login");
    const brand = (e: MouseEvent) => {
      if (!(e.target as Element).closest(".qf-brand") || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      navigate("/");
    };
    frame.addEventListener("qs-sign-in", signIn);
    frame.addEventListener("qs-sign-out", logout);
    frame.addEventListener("click", brand);
    return () => {
      frame.removeEventListener("qs-sign-in", signIn);
      frame.removeEventListener("qs-sign-out", logout);
      frame.removeEventListener("click", brand);
    };
  }, [navigate, logout]);

  return (
    <div className={`app-header-wrap ${kiosk ? "kiosk" : ""}`}>
      <qs-frame
        ref={frameRef}
        class={`app-header ${user ? "signed-in" : "signed-out"}`}
        brand="Pinewood Control"
        brand-sub="Race night for pinewood derbies"
        brand-href="/"
        version={VERSION || undefined}
      >
        {/* The switcher between qStored's apps (public/qstored-switcher.js); the mark shows until it loads */}
        <qs-app-switcher current="pinewood">
          <BrandMark />
        </qs-app-switcher>
        <nav className="app-nav" aria-label="Main">
          <NavLink to="/events" className="nav-link" aria-label="Events">
            <TrophyIcon />
            <span>Events</span>
          </NavLink>
          {user ? (
            <NavLink to="/patrols" className="nav-link">
              <PatrolIcon />
              <span>Patrols</span>
            </NavLink>
          ) : null}
          {user ? (
            <NavLink to="/setups" className="nav-link">
              <SetupsIcon />
              <span>Setups</span>
            </NavLink>
          ) : null}
          <button type="button" className="nav-link" onClick={openHelp} aria-label="Help">
            <HelpIcon />
            <span>Help</span>
          </button>
        </nav>
        {onRelink ? (
          <button type="button" className="relink-btn" data-frame-end onClick={onRelink} aria-label="Re-pair device">
            <LinkIcon />
            <span>Re-pair</span>
          </button>
        ) : null}
      </qs-frame>
      <BackendStatusBanner />
    </div>
  );
}

/** A phone-sized screen, where the pages go in the profile menu */
function useNarrow() {
  const query = "(max-width: 768px)";
  const [narrow, setNarrow] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const change = () => setNarrow(m.matches);
    m.addEventListener("change", change);
    return () => m.removeEventListener("change", change);
  }, []);
  return narrow;
}
