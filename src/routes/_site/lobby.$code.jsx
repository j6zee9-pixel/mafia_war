import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Play, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import GuestDialog from "@/components/GuestDialog";
import InviteFriendDialog from "@/components/lobby/InviteFriendDialog";
import PlayerGrid from "@/components/lobby/PlayerGrid";
import RoomCodeCard from "@/components/lobby/RoomCodeCard";
import RoomSettings from "@/components/lobby/RoomSettings";
import { useIdentity } from "@/lib/identity";
import { clearPlayerId, getPlayerId, saveActiveRoom, savePlayerId } from "@/lib/playerStorage";
import { getRoom, joinRoom, leaveRoom, startGame } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/lobby/$code")({
  head: () => ({
    meta: [{ title: "غرفة مافيا" }, { name: "description", content: "غرفة انتظار مافيا: اللاعبون المنضمون وزر بدء اللعبة." }],
  }),
  component: LobbyPage,
});

function LobbyPage() {
  const { code } = Route.useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { identity, isLoading: identityLoading, saveGuest } = useIdentity();
  const [playerId, setPlayerId] = useState(null);
  const [guestOpen, setGuestOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const fetchRoom = useServerFn(getRoom);
  const joinFn = useServerFn(joinRoom);
  const leaveFn = useServerFn(leaveRoom);
  const startFn = useServerFn(startGame);

  useEffect(() => {
    setPlayerId(getPlayerId(code));
  }, [code]);

  const roomQuery = useQuery({
    queryKey: ["room", code],
    queryFn: () => fetchRoom({ data: { code } }),
    refetchInterval: 6000,
  });

  const room = roomQuery.data?.room;
  const players = roomQuery.data?.players || [];
  const me = players.find((player) => player.id === playerId);

  useEffect(() => {
    if (room && room.status !== "waiting") {
      navigate({ to: "/game/$code", params: { code } });
    }
  }, [room?.status, code, navigate]);

  const join = async (guest) => {
    setBusy(true);
    try {
      const res = await joinFn({
        data: {
          code,
          guestId: guest?.id,
          guestName: guest?.name,
          guestAvatar: guest?.avatar,
        },
      });
      if (!res?.ok) {
        toast.error(res?.error || "تعذّر الانضمام إلى الغرفة");
        return;
      }
      savePlayerId(code, res.player.id);
      saveActiveRoom(code);
      setPlayerId(res.player.id);
      toast.success("انضممت إلى الغرفة");
      queryClient.invalidateQueries({ queryKey: ["room", code] });
    } catch {
      toast.error("تعذّر الانضمام إلى الغرفة");
    } finally {
      setBusy(false);
    }
  };

  const leave = async () => {
    setBusy(true);
    try {
      if (playerId && room?.id) await leaveFn({ data: { roomId: room.id, playerId } });
      clearPlayerId(code);
      navigate({ to: "/" });
    } catch {
      toast.error("تعذّرت مغادرة الغرفة");
      setBusy(false);
    }
  };

  const start = async () => {
    setBusy(true);
    try {
      const res = await startFn({ data: { roomId: room.id, playerId } });
      if (!res?.ok) {
        toast.error(res?.error || "تعذّر بدء اللعبة");
        return;
      }
      toast.success("بدأت اللعبة ووُزّعت الأدوار");
      queryClient.invalidateQueries({ queryKey: ["room", code] });
    } catch {
      toast.error("تعذّر بدء اللعبة");
    } finally {
      setBusy(false);
    }
  };

  if (roomQuery.isLoading || identityLoading) {
    return (
      <div className="mx-auto flex max-w-4xl items-center justify-center px-5 py-24 text-muted-foreground">
        <Loader2 className="me-3 h-5 w-5 animate-spin" />
        جارٍ تحميل الغرفة…
      </div>
    );
  }

  if (!room) {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <h1 className="text-3xl text-foreground">لم نجد هذه الغرفة</h1>
        <p className="mt-3 text-sm text-muted-foreground">تأكد من الرمز، أو أنشئ غرفة جديدة وشارك رابطها مع أصدقائك.</p>
        <Button asChild className="mt-6">
          <Link to="/">العودة إلى الرئيسية</Link>
        </Button>
      </div>
    );
  }

  const isHost = Boolean(me?.is_host);
  const canStart = isHost && players.length >= (room.min_players || 5) && room.status === "waiting";

  return (
    <div className="mx-auto max-w-4xl space-y-5 px-5 py-10">
      <RoomCodeCard
        room={{ ...room, players_count: players.length }}
        isHost={isHost}
        canInvite={isHost && identity?.type === "user"}
        onInvite={() => setInviteOpen(true)}
        onLeave={leave}
      />

      {isHost && room.status === "waiting" && (
        <RoomSettings
          room={room}
          playerId={playerId}
          onSaved={() => queryClient.invalidateQueries({ queryKey: ["room", code] })}
        />
      )}

      {!identity && (
        <div className="panel rounded-2xl p-6 text-center">
          <h2 className="text-xl text-foreground">عرّفنا بنفسك للانضمام</h2>
          <p className="mt-2 text-sm text-muted-foreground">يمكنك اللعب باسم مستعار، أو تسجيل الدخول لحفظ مستواك ونقاطك.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Button onClick={() => setGuestOpen(true)} className="gap-2">
              <UserPlus className="h-4 w-4" />
              العب كضيف
            </Button>
            <Button asChild variant="outline">
              <Link to="/login">تسجيل الدخول</Link>
            </Button>
          </div>
        </div>
      )}

      {identity && !me && room.status === "waiting" && (
        <div className="panel flex flex-col items-center gap-3 rounded-2xl p-6 text-center sm:flex-row sm:justify-between sm:text-start">
          <p className="text-sm text-muted-foreground">أنت لست في هذه الغرفة بعد.</p>
          <Button onClick={() => join(identity.type === "guest" ? identity : null)} disabled={busy} className="gap-2">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
            انضم إلى الغرفة
          </Button>
        </div>
      )}

      {room.status !== "waiting" && (
        <div className="panel rounded-2xl p-6 text-sm text-muted-foreground">
          اللعبة بدأت بالفعل. جارٍ نقلك إلى شاشة اللعبة…
        </div>
      )}

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg text-foreground">اللاعبون</h2>
          <span className="text-xs text-muted-foreground">
            {players.length} من {room.max_players}
          </span>
        </div>
        <PlayerGrid players={players} maxPlayers={room.max_players} meId={playerId} />
      </section>

      {room.status === "waiting" && (
        <div className="panel flex flex-col items-center gap-4 rounded-2xl p-6 text-center">
          {isHost ? (
            <>
              <p className="text-sm text-muted-foreground">
                {players.length < (room.min_players || 5)
                  ? `تحتاج ${(room.min_players || 5) - players.length} لاعبين إضافيين لبدء اللعبة`
                  : "كل شيء جاهز. ابدأ اللعبة وستُوزّع الأدوار سرّياً على الجميع."}
              </p>
              <Button size="lg" onClick={start} disabled={!canStart || busy} className="glow-primary gap-2">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                بدء اللعبة
              </Button>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">بانتظار المضيف لبدء اللعبة…</p>
          )}
        </div>
      )}

      <GuestDialog
        open={guestOpen}
        onOpenChange={setGuestOpen}
        onSubmit={({ name, avatar }) => {
          const guest = { id: crypto.randomUUID(), name, avatar };
          saveGuest(guest);
          setGuestOpen(false);
          join(guest);
        }}
      />

      {identity?.type === "user" && (
        <InviteFriendDialog open={inviteOpen} onOpenChange={setInviteOpen} room={room} />
      )}
    </div>
  );
}