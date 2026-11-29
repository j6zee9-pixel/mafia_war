const playerKey = (code) => `mafia_player_${String(code).toUpperCase()}`;

export function savePlayerId(code, playerId) {
  try {
    window.localStorage.setItem(playerKey(code), playerId);
  } catch {
    /* ignore storage failures */
  }
}

export function getPlayerId(code) {
  try {
    return window.localStorage.getItem(playerKey(code));
  } catch {
    return null;
  }
}

export function clearPlayerId(code) {
  try {
    window.localStorage.removeItem(playerKey(code));
  } catch {
    /* ignore */
  }
}

const ACTIVE_ROOM_KEY = "mafia_active_room";

export function saveActiveRoom(code) {
  try {
    window.localStorage.setItem(ACTIVE_ROOM_KEY, String(code).toUpperCase());
  } catch {
    /* ignore */
  }
}

export function getActiveRoom() {
  try {
    return window.localStorage.getItem(ACTIVE_ROOM_KEY);
  } catch {
    return null;
  }
}

export function clearActiveRoom() {
  try {
    window.localStorage.removeItem(ACTIVE_ROOM_KEY);
  } catch {
    /* ignore */
  }
}

export function inviteLink(code) {
  if (typeof window === "undefined") return `/lobby/${code}`;
  return `${window.location.origin}/lobby/${code}`;
}