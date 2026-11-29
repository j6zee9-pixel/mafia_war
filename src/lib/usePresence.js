import { useEffect } from "react";
import { simpleAuth } from "@/lib/simple-storage";

// Keeps the signed-in user's last_seen fresh so friends can see who is online.
export function usePresence(user) {
  useEffect(() => {
    if (!user?.id) return undefined;

    const ping = () => simpleAuth.updateMe({ last_seen: new Date().toISOString() }).catch(() => {});
    ping();
    const id = window.setInterval(ping, 60000);
    return () => window.clearInterval(id);
  }, [user?.id]);
}