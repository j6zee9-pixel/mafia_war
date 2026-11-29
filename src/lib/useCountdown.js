import { useEffect, useState } from "react";

// Seconds left in the current phase, recomputed from the server deadline.
export function useCountdown(endsAt, paused) {
  const [left, setLeft] = useState(0);

  useEffect(() => {
    if (paused || !endsAt) {
      setLeft(0);
      return undefined;
    }
    const target = new Date(endsAt).getTime();
    const tick = () => setLeft(Math.max(0, Math.round((target - Date.now()) / 1000)));
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [endsAt, paused]);

  return left;
}