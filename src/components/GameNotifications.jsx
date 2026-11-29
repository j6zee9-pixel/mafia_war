import { useEffect, useState } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { BellRing, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { clearActiveRoom, getActiveRoom } from "@/lib/playerStorage";

// Watches the player's last room and alerts them the moment the host starts the game.
export default function GameNotifications() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    const code = getActiveRoom();
    if (!code) return undefined;

    // Poll the room status every 5 seconds (Base44 realtime subscriptions removed)
    const checkRoom = async () => {
      try {
        const { tickGame } = await import("@/lib/game-server-fns");
        const view = await tickGame({ data: { code, playerId: undefined, guestId: undefined } });
        if (view?.room && view.room.status === "playing" && view.room.round === 1) {
          setAlert({ code: view.room.code });
        }
      } catch {
        /* ignore polling errors */
      }
    };

    checkRoom();
    const id = window.setInterval(checkRoom, 5000);
    return () => window.clearInterval(id);
  }, [pathname]);

  useEffect(() => {
    if (!alert) return undefined;
    const id = window.setTimeout(() => setAlert(null), 30000);
    return () => window.clearTimeout(id);
  }, [alert]);

  if (!alert) return null;
  if (pathname.includes(`/game/${alert.code}`) || pathname.includes(`/lobby/${alert.code}`)) return null;

  return (
    <div className="pointer-events-none fixed inset-x-3 bottom-4 z-50 mx-auto max-w-md">
      <div className="panel pointer-events-auto flex items-center gap-3 rounded-2xl border-accent/40 p-4 glow-accent">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-accent/40 bg-accent/10">
          <BellRing className="h-5 w-5 text-accent" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">بدأت اللعبة</p>
          <p className="truncate text-[11px] text-muted-foreground">
            غرفة <span dir="ltr" className="font-mono">{alert.code}</span> — ادخل الآن قبل أن تفوتك الجولة
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => {
            setAlert(null);
            navigate({ to: "/game/$code", params: { code: alert.code } });
          }}
        >
          دخول
        </Button>
        <button
          type="button"
          onClick={() => {
            setAlert(null);
            clearActiveRoom();
          }}
          className="text-muted-foreground transition hover:text-foreground"
          aria-label="إغلاق التنبيه"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}