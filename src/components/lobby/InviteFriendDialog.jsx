import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Send, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { simpleStorage } from "@/lib/simple-storage";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useSimpleAuth } from "@/lib/simple-auth";

export default function InviteFriendDialog({ open, onOpenChange, room }) {
  const { user } = useSimpleAuth();
  const [sent, setSent] = useState([]);
  const [busyId, setBusyId] = useState(null);

  const { data: friendships = [], isLoading } = useQuery({
    queryKey: ["friendships", user?.id],
    queryFn: () =>
      simpleStorage.Friendship.filter({ $or: [{ requester_id: user.id }, { addressee_id: user.id }] }),
    enabled: Boolean(user?.id) && open,
  });

  const friends = friendships
    .filter((item) => item.status === "accepted")
    .map((item) =>
      item.requester_id === user?.id
        ? { id: item.addressee_id, name: item.addressee_name }
        : { id: item.requester_id, name: item.requester_name }
    );

  const invite = async (friend) => {
    setBusyId(friend.id);
    try {
      await simpleStorage.RoomInvite.create({
        room_id: room.id,
        room_code: room.code,
        from_user_id: user.id,
        from_name: user.display_name || user.full_name || "لاعب",
        to_user_id: friend.id,
        to_name: friend.name,
        status: "pending",
      });
      setSent((prev) => [...prev, friend.id]);
      toast.success(`تمت دعوة ${friend.name}`);
    } catch {
      toast.error("تعذّر إرسال الدعوة");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="panel border-border/70 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">دعوة صديق</DialogTitle>
          <DialogDescription>سيصل صديقك إشعار بدعوة للانضمام إلى الغرفة {room.code}.</DialogDescription>
        </DialogHeader>

        <div className="max-h-72 space-y-2 overflow-y-auto scrollbar-none">
          {isLoading && <p className="py-6 text-center text-sm text-muted-foreground">جارٍ تحميل الأصدقاء…</p>}
          {!isLoading && !friends.length && (
            <p className="py-6 text-center text-sm text-muted-foreground">
              لا يوجد أصدقاء بعد. أضف أصدقاءك من صفحة الأصدقاء.
            </p>
          )}
          {friends.map((friend) => (
            <div key={friend.id} className="flex items-center justify-between rounded-xl border border-border/70 p-3">
              <span className="text-sm text-foreground">{friend.name}</span>
              <Button
                size="sm"
                variant={sent.includes(friend.id) ? "ghost" : "outline"}
                disabled={sent.includes(friend.id) || busyId === friend.id}
                onClick={() => invite(friend)}
                className="gap-2"
              >
                {sent.includes(friend.id) ? <UserPlus className="h-3.5 w-3.5" /> : <Send className="h-3.5 w-3.5" />}
                {sent.includes(friend.id) ? "تمت الدعوة" : "دعوة"}
              </Button>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}