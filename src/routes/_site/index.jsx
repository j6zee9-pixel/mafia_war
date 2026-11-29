import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import GuestDialog from "@/components/GuestDialog";
import CreateRoomDialog from "@/components/home/CreateRoomDialog";
import Hero from "@/components/home/Hero";
import HowToPlay from "@/components/home/HowToPlay";
import JoinRoomDialog from "@/components/home/JoinRoomDialog";
import RolesSection from "@/components/home/RolesSection";
import { useIdentity } from "@/lib/identity";
import { saveActiveRoom, savePlayerId } from "@/lib/playerStorage";
import { createRoom, joinRoom } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/")({
  head: () => ({
    meta: [
      { title: "مافيا — أنشئ غرفة والعب مع أصدقائك" },
      {
        name: "description",
        content: "لعبة مافيا عربية عبر الإنترنت: غرف خاصة من 5 إلى 15 لاعباً، أدوار سرّية، وتوزيع تلقائي عند بدء اللعبة.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const navigate = useNavigate();
  const { identity, saveGuest } = useIdentity();
  const createFn = useServerFn(createRoom);
  const joinFn = useServerFn(joinRoom);

  const [createOpen, setCreateOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const [guestOpen, setGuestOpen] = useState(false);
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);

  const guestFields = (guest) =>
    guest ? { guestId: guest.id, guestName: guest.name, guestAvatar: guest.avatar } : {};

  const runCreate = async ({ maxPlayers, mode }, guest) => {
    setBusy(true);
    try {
      const res = await createFn({ data: { maxPlayers, mode, ...guestFields(guest) } });
      if (!res?.ok) {
        toast.error(res?.error || "تعذّر إنشاء الغرفة");
        return;
      }
      savePlayerId(res.room.code, res.player.id);
      saveActiveRoom(res.room.code);
      setCreateOpen(false);
      navigate({ to: "/lobby/$code", params: { code: res.room.code } });
    } catch {
      toast.error("تعذّر إنشاء الغرفة، حاول مرة أخرى");
    } finally {
      setBusy(false);
    }
  };

  const runJoin = async (code, guest) => {
    setBusy(true);
    try {
      const res = await joinFn({ data: { code, ...guestFields(guest) } });
      if (!res?.ok) {
        toast.error(res?.error || "تعذّر الانضمام إلى الغرفة");
        return;
      }
      savePlayerId(res.room.code, res.player.id);
      saveActiveRoom(res.room.code);
      setJoinOpen(false);
      navigate({ to: "/lobby/$code", params: { code: res.room.code } });
    } catch {
      toast.error("تعذّر الانضمام إلى الغرفة، حاول مرة أخرى");
    } finally {
      setBusy(false);
    }
  };

  const currentGuest = identity?.type === "guest" ? identity : null;

  const handleCreate = ({ maxPlayers, mode }) => {
    if (!identity) {
      setPending({ type: "create", maxPlayers, mode });
      setCreateOpen(false);
      setGuestOpen(true);
      return;
    }
    runCreate({ maxPlayers, mode }, currentGuest);
  };

  const handleJoin = (code) => {
    if (!identity) {
      setPending({ type: "join", code });
      setJoinOpen(false);
      setGuestOpen(true);
      return;
    }
    runJoin(code, currentGuest);
  };

  return (
    <>
      <Hero onCreate={() => setCreateOpen(true)} onJoin={() => setJoinOpen(true)} />
      <RolesSection />
      <HowToPlay />

      <CreateRoomDialog open={createOpen} onOpenChange={setCreateOpen} onCreate={handleCreate} loading={busy} />
      <JoinRoomDialog open={joinOpen} onOpenChange={setJoinOpen} onJoin={handleJoin} loading={busy} />
      <GuestDialog
        open={guestOpen}
        onOpenChange={setGuestOpen}
        onSubmit={({ name, avatar }) => {
          const guest = { id: crypto.randomUUID(), name, avatar };
          saveGuest(guest);
          setGuestOpen(false);
          if (pending?.type === "create") runCreate({ maxPlayers: pending.maxPlayers, mode: pending.mode }, guest);
          if (pending?.type === "join") runJoin(pending.code, guest);
          setPending(null);
        }}
      />
    </>
  );
}