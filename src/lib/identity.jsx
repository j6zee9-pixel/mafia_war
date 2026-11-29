import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useSimpleAuth } from "@/lib/simple-auth";

const GUEST_KEY = "mafia_guest_identity";

const IdentityContext = createContext(null);

function readGuest() {
  try {
    const raw = window.localStorage.getItem(GUEST_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function IdentityProvider({ children }) {
  const { user, isLoadingAuth } = useSimpleAuth();
  const [guest, setGuest] = useState(null);
  const [guestLoaded, setGuestLoaded] = useState(false);

  useEffect(() => {
    setGuest(readGuest());
    setGuestLoaded(true);
  }, []);

  const saveGuest = useCallback((next) => {
    setGuest(next);
    try {
      if (next) window.localStorage.setItem(GUEST_KEY, JSON.stringify(next));
      else window.localStorage.removeItem(GUEST_KEY);
    } catch {
      /* storage unavailable: keep in memory only */
    }
  }, []);

  const identity = user
    ? {
        type: "user",
        id: user.id,
        name: user.display_name || user.full_name || user.email,
        avatar: user.avatar_url || null,
        user,
      }
    : guest
      ? { type: "guest", id: guest.id, name: guest.name, avatar: guest.avatar, guest }
      : null;

  const value = {
    identity,
    guest,
    saveGuest,
    isLoading: isLoadingAuth || !guestLoaded,
    isGuest: !user && Boolean(guest),
  };

  return <IdentityContext.Provider value={value}>{children}</IdentityContext.Provider>;
}

export function useIdentity() {
  const ctx = useContext(IdentityContext);
  if (!ctx) throw new Error("useIdentity must be used inside IdentityProvider");
  return ctx;
}