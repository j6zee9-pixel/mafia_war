import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, DoorOpen, Loader2, UserPlus, X } from "lucide-react";
import { toast } from "sonner";
import { simpleStorage } from "@/lib/simple-storage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSimpleAuth } from "@/lib/simple-auth";
import { getFriendsPresence, sendFriendRequest } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/friends")({
  head: () => ({ meta: [{ title: "الأصدقاء — مافيا" }] }),
  component: FriendsPage,
});

function FriendsPage() {
  const { user } = useSimpleAuth();
  const queryClient = useQueryClient();
  const sendFn = useServerFn(sendFriendRequest);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  const friendshipsQuery = useQuery({
    queryKey: ["friendships", user?.id],
    queryFn: () =>
      simpleStorage.Friendship.filter({ $or: [{ requester_id: user.id }, { addressee_id: user.id }] }),
    enabled: Boolean(user?.id),
  });

  const invitesQuery = useQuery({
    queryKey: ["room-invites", user?.id],
    queryFn: () => simpleStorage.RoomInvite.filter({ to_user_id: user.id, status: "pending" }),
    enabled: Boolean(user?.id),
  });

  const friendships = friendshipsQuery.data || [];
  const presenceFn = useServerFn(getFriendsPresence);
  const { data: presenceData } = useQuery({
    queryKey: ["friends-presence", user?.id],
    queryFn: () => presenceFn(),
    enabled: Boolean(user?.id),
    refetchInterval: 60000,
  });
  const presence = presenceData?.presence || {};

  const invites = invitesQuery.data || [];

  const friends = friendships
    .filter((item) => item.status === "accepted")
    .map((item) =>
      item.requester_id === user?.id
        ? { id: item.addressee_id, name: item.addressee_name }
        : { id: item.requester_id, name: item.requester_name }
    );

  const incoming = friendships.filter((item) => item.status === "pending" && item.addressee_id === user?.id);
  const outgoing = friendships.filter((item) => item.status === "pending" && item.requester_id === user?.id);

  const add = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      const res = await sendFn({ data: { email } });
      if (!res?.ok) {
        toast.error(res?.error || "تعذّر إرسال الطلب");
        return;
      }
      toast.success(res.message);
      setEmail("");
      queryClient.invalidateQueries({ queryKey: ["friendships", user?.id] });
    } catch {
      toast.error("تعذّر إرسال الطلب");
    } finally {
      setBusy(false);
    }
  };

  const respond = async (friendship, status) => {
    try {
      await simpleStorage.Friendship.update(friendship.id, { status });
      queryClient.invalidateQueries({ queryKey: ["friendships", user?.id] });
      toast.success(status === "accepted" ? "تمت إضافة الصديق" : "تم رفض الطلب");
    } catch {
      toast.error("تعذّر تحديث الطلب");
    }
  };

  const closeInvite = async (invite) => {
    try {
      await simpleStorage.RoomInvite.update(invite.id, { status: "declined" });
      queryClient.invalidateQueries({ queryKey: ["room-invites", user?.id] });
    } catch {
      toast.error("تعذّر تحديث الدعوة");
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5 px-5 py-10">
      {invites.length > 0 && (
        <section className="panel rounded-2xl p-6">
          <h2 className="text-lg text-foreground">دعوات إلى غرف</h2>
          <div className="mt-4 space-y-2">
            {invites.map((invite) => (
              <div key={invite.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent/30 bg-accent/5 p-3">
                <div>
                  <p className="text-sm text-foreground">{invite.from_name} دعاك إلى غرفة</p>
                  <p dir="ltr" className="mt-1 font-mono text-sm tracking-[0.25em] text-accent">
                    {invite.room_code}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button asChild size="sm" className="gap-2">
                    <Link to="/lobby/$code" params={{ code: invite.room_code }}>
                      <DoorOpen className="h-3.5 w-3.5" />
                      انضم
                    </Link>
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => closeInvite(invite)} aria-label="تجاهل الدعوة">
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="panel rounded-2xl p-6">
        <h1 className="font-display text-2xl text-foreground">إضافة صديق</h1>
        <p className="mt-2 text-sm text-muted-foreground">أدخل بريد صديقك المسجّل في اللعبة لإرسال طلب صداقة.</p>
        <form onSubmit={add} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="friend@example.com"
            className="bg-secondary/40"
            required
          />
          <Button type="submit" disabled={busy} className="gap-2">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
            إرسال الطلب
          </Button>
        </form>
      </section>

      {incoming.length > 0 && (
        <section className="panel rounded-2xl p-6">
          <h2 className="text-lg text-foreground">طلبات واردة</h2>
          <div className="mt-4 space-y-2">
            {incoming.map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-xl border border-border/70 p-3">
                <span className="text-sm text-foreground">{item.requester_name}</span>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => respond(item, "accepted")} className="gap-1">
                    <Check className="h-3.5 w-3.5" />
                    قبول
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => respond(item, "declined")}>
                    رفض
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="panel rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg text-foreground">أصدقائي</h2>
          <span className="text-xs text-muted-foreground">
            {friends.length} صديق · {friends.filter((friend) => presence[friend.id]?.online).length} متصل
          </span>
        </div>
        <div className="mt-4 space-y-2">
          {!friends.length && <p className="text-sm text-muted-foreground">لا يوجد أصدقاء بعد. أضف أول صديق من الأعلى.</p>}
          {friends.map((friend) => {
            const online = Boolean(presence[friend.id]?.online);
            return (
              <div key={friend.id} className="flex items-center justify-between rounded-xl border border-border/70 p-3">
                <span className="flex items-center gap-2 text-sm text-foreground">
                  <span
                    className={
                      online
                        ? "h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_hsl(160_84%_60%/0.8)]"
                        : "h-2 w-2 rounded-full bg-muted-foreground/40"
                    }
                  />
                  {friend.name}
                </span>
                <span className={online ? "text-[11px] text-emerald-300" : "text-[11px] text-muted-foreground"}>
                  {online ? "متصل الآن" : "غير متصل"}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {outgoing.length > 0 && (
        <section className="panel rounded-2xl p-6">
          <h2 className="text-lg text-foreground">طلبات معلّقة</h2>
          <div className="mt-4 space-y-2">
            {outgoing.map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-xl border border-border/60 p-3">
                <span className="text-sm text-muted-foreground">{item.addressee_name}</span>
                <span className="text-[11px] text-muted-foreground">بانتظار القبول</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}