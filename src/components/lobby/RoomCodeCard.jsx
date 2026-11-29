import { useState } from "react";
import { Check, Copy, Link2, LogOut, Share2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { GAME_MODES } from "@/lib/game-phases";
import { inviteLink } from "@/lib/playerStorage";
import { cn } from "@/lib/utils";

const STATUS_LABEL = {
  waiting: { text: "بانتظار اللاعبين", tone: "border-accent/40 bg-accent/10 text-accent" },
  playing: { text: "اللعبة جارية", tone: "border-sky-400/30 bg-sky-400/10 text-sky-300" },
  finished: { text: "انتهت اللعبة", tone: "border-border bg-secondary/40 text-muted-foreground" },
};

export default function RoomCodeCard({ room, isHost, onInvite, onLeave, canInvite }) {
  const [copied, setCopied] = useState("");
  const status = STATUS_LABEL[room.status] || STATUS_LABEL.waiting;

  const copy = async (value, label) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      setTimeout(() => setCopied(""), 1800);
      toast.success(label === "code" ? "تم نسخ رمز الغرفة" : "تم نسخ رابط الدعوة");
    } catch {
      toast.error("تعذّر النسخ، انسخه يدوياً");
    }
  };

  return (
    <div className="panel rounded-2xl p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs text-muted-foreground">رمز الغرفة</p>
          <div className="mt-2 flex items-center gap-3">
            <span dir="ltr" className="font-mono text-4xl tracking-[0.3em] text-foreground">
              {room.code}
            </span>
            <Button variant="ghost" size="icon" onClick={() => copy(room.code, "code")} aria-label="نسخ الرمز">
              {copied === "code" ? <Check className="h-4 w-4 text-accent" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className={cn("inline-block rounded-full border px-2.5 py-1 text-[11px]", status.tone)}>
              {status.text}
            </span>
            <span className="inline-block rounded-full border border-border/70 bg-secondary/40 px-2.5 py-1 text-[11px] text-muted-foreground">
              {GAME_MODES[room.mode]?.label || GAME_MODES.classic.label}
            </span>
          </div>
        </div>

        <div className="text-end">
          <p className="text-xs text-muted-foreground">اللاعبون</p>
          <p dir="ltr" className="mt-1 text-2xl font-semibold">
            {room.players_count || 0}
            <span className="text-sm text-muted-foreground"> / {room.max_players}</span>
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">الحد الأدنى {room.min_players || 5} لاعبين</p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={() => copy(inviteLink(room.code), "link")} className="gap-2">
          {copied === "link" ? <Check className="h-4 w-4 text-accent" /> : <Link2 className="h-4 w-4" />}
          نسخ رابط الدعوة
        </Button>
        {canInvite && (
          <Button variant="outline" size="sm" onClick={onInvite} className="gap-2">
            <UserPlus className="h-4 w-4" />
            دعوة صديق
          </Button>
        )}
        <Button variant="ghost" size="sm" onClick={onLeave} className="gap-2 text-muted-foreground">
          <LogOut className="h-4 w-4" />
          مغادرة الغرفة
        </Button>
      </div>
    </div>
  );
}