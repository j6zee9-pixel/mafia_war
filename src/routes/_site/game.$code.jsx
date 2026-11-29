import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import ChatPanel from "@/components/game/ChatPanel";
import GameHeader from "@/components/game/GameHeader";
import PhasePanel from "@/components/game/PhasePanel";
import PlayersStrip from "@/components/game/PlayersStrip";
import WelcomeDialog from "@/components/game/WelcomeDialog";
import RoleCard from "@/components/lobby/RoleCard";
import { useIdentity } from "@/lib/identity";
import { PHASE_META, modeLabel } from "@/lib/game-phases";
import { heartbeat, sendMessage, submitNightAction, submitVote, tickGame } from "@/lib/game-server-fns";
import { getPlayerId, saveActiveRoom } from "@/lib/playerStorage";
import { playSequence, playSound, setMuted, unlockAudio } from "@/lib/sounds";
import { useCountdown } from "@/lib/useCountdown";

export const Route = createFileRoute("/_site/game/$code")({
  head: () => ({ meta: [{ title: "اللعبة جارية — مافيا" }] }),
  component: GamePage,
});

function GamePage() {
  const { code } = Route.useParams();
  const queryClient = useQueryClient();
  const { identity } = useIdentity();
  const [playerId, setPlayerId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [muted, setMutedState] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(true);
  const lastPhase = useRef(null);

  const tickFn = useServerFn(tickGame);
  const beatFn = useServerFn(heartbeat);
  const actionFn = useServerFn(submitNightAction);
  const voteFn = useServerFn(submitVote);
  const msgFn = useServerFn(sendMessage);

  useEffect(() => {
    setPlayerId(getPlayerId(code));
    setWelcomeOpen(true);
    saveActiveRoom(code);
  }, [code]);

  useEffect(() => {
    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  const guestId = identity?.type === "guest" ? identity.id : undefined;

  const { data: view, isLoading } = useQuery({
    queryKey: ["game", code, playerId || "none"],
    queryFn: () => tickFn({ data: { code, playerId: playerId || undefined, guestId } }),
    refetchInterval: 1500,
  });

  const room = view?.room;

  useEffect(() => {
    if (!playerId) return undefined;
    const beat = () => beatFn({ data: { playerId } }).catch(() => {});
    beat();
    const id = window.setInterval(beat, 8000);
    return () => window.clearInterval(id);
  }, [playerId, beatFn]);

  useEffect(() => {
    if (!room) return;
    const key = `${room.round}:${room.phase}`;
    if (lastPhase.current === key) return;
    lastPhase.current = key;
    const meta = PHASE_META[room.phase];
    if (!meta?.sound) return;
    if (meta.extraSound) playSequence(meta.sound, meta.extraSound);
    else playSound(meta.sound);
  }, [room?.round, room?.phase]);

  const left = useCountdown(room?.phase_ends_at, room?.paused);

  const run = async (fn, targetPlayerId) => {
    if (!playerId) return;
    setBusy(true);
    try {
      const res = await fn({ data: { playerId, targetPlayerId } });
      if (!res?.ok) {
        toast.error(res?.error || "تعذّر تنفيذ الحركة");
        return;
      }
      queryClient.invalidateQueries({ queryKey: ["game", code] });
    } catch {
      toast.error("تعذّر تنفيذ الحركة");
    } finally {
      setBusy(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto flex max-w-3xl items-center justify-center px-5 py-24 text-muted-foreground">
        <Loader2 className="me-3 h-5 w-5 animate-spin" />
        جارٍ تحميل الجولة…
      </div>
    );
  }

  if (!room) {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <h1 className="text-3xl text-foreground">لم نجد هذه الغرفة</h1>
        <Button asChild className="mt-6">
          <Link to="/">العودة إلى الرئيسية</Link>
        </Button>
      </div>
    );
  }

  if (room.status === "waiting") {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <h1 className="text-3xl text-foreground">لم تبدأ اللعبة بعد</h1>
        <p className="mt-3 text-sm text-muted-foreground">عد إلى غرفة الانتظار وانتظر المضيف.</p>
        <Button asChild className="mt-6">
          <Link to="/lobby/$code" params={{ code }}>
            غرفة الانتظار
          </Link>
        </Button>
      </div>
    );
  }

  const isNightPhase = ["mafia", "doctor", "detective", "sniper", "resolve"].includes(room.phase);
  const myPlayer = view.players.find((player) => player.id === playerId);
  const chatChannel = isNightPhase && view.myRole?.role_key === "mafia" ? "mafia" : "public";
  const chatMessages = (view.messages || []).filter((message) => message.channel === chatChannel);
  const canChat =
    Boolean(myPlayer?.is_alive) && room.status === "playing" && (chatChannel === "mafia" || !isNightPhase);
  const chatHint = !myPlayer
    ? "أنت مشاهد في هذه الغرفة"
    : !myPlayer.is_alive
      ? "أنت خارج اللعبة"
      : isNightPhase
        ? "الدردشة العامة مغلقة أثناء الليل"
        : "الدردشة مغلقة الآن";

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-5 py-8">
      <GameHeader
        room={room}
        left={left}
        muted={muted}
        onToggleMute={() => {
          const next = !muted;
          setMutedState(next);
          setMuted(next);
        }}
      />

      <PhasePanel
        view={view}
        playerId={playerId}
        busy={busy}
        onAction={(targetId) => run(actionFn, targetId)}
        onVote={(targetId) => run(voteFn, targetId)}
      />

      {view.myRole && <RoleCard role={view.myRole} />}

      <ChatPanel
        messages={chatMessages}
        channel={chatChannel}
        canSend={canChat}
        hint={chatHint}
        busy={busy}
        meId={playerId}
        onSend={async (text) => {
          setBusy(true);
          try {
            const res = await msgFn({ data: { playerId, text } });
            if (!res?.ok) {
              toast.error(res?.error || "تعذّر إرسال الرسالة");
              return;
            }
            queryClient.invalidateQueries({ queryKey: ["game", code] });
          } catch {
            toast.error("تعذّر إرسال الرسالة");
          } finally {
            setBusy(false);
          }
        }}
      />

      <PlayersStrip players={view.players} playerId={playerId} />

      <WelcomeDialog
        open={welcomeOpen && Boolean(view.myRole) && room.round === 1 && room.phase !== "ended"}
        onClose={() => setWelcomeOpen(false)}
        role={view.myRole}
        modeLabel={modeLabel(room.mode)}
      />
    </div>
  );
}