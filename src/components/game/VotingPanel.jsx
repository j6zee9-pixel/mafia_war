import { Vote } from "lucide-react";
import TargetPicker from "./TargetPicker";

export default function VotingPanel({ view, me, busy, onVote }) {
  const isResult = view.room.phase === "vote_result";
  const alive = view.players.filter((player) => player.is_alive);
  const voted = view.players.find((player) => player.id === view.myVoteId);
  const tally = Object.entries(view.tally || {}).sort((a, b) => b[1] - a[1]);

  if (isResult) {
    return (
      <div className="panel rounded-2xl p-6">
        <div className="flex items-center gap-2 text-primary">
          <Vote className="h-4 w-4" />
          <p className="text-xs">نتيجة التصويت</p>
        </div>
        <h2 className="mt-3 font-display text-2xl text-foreground">{view.room.last_result}</h2>

        <div className="mt-5 space-y-2">
          {!tally.length && <p className="text-sm text-muted-foreground">لم تُسجّل أصوات في هذه الجولة.</p>}
          {tally.map(([name, count]) => (
            <div key={name} className="flex items-center justify-between rounded-lg border border-border/60 bg-secondary/30 px-3 py-2">
              <span className="text-sm text-foreground">{name}</span>
              <span className="text-sm text-accent">{count}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (me && !me.is_alive) {
    return (
      <div className="panel rounded-2xl p-8 text-center">
        <h2 className="font-display text-2xl text-foreground">أنت خارج اللعبة</h2>
        <p className="mt-3 text-sm text-muted-foreground">يمكنك متابعة التصويت بصمت حتى تنتهي الجولة.</p>
      </div>
    );
  }

  return (
    <div className="panel rounded-2xl p-6">
      <div className="flex items-center gap-2 text-accent">
        <Vote className="h-4 w-4" />
        <p className="text-xs">التصويت</p>
      </div>
      <h2 className="mt-2 font-display text-2xl text-foreground">صوّت لإقصاء أحد اللاعبين</h2>
      <p className="mt-2 text-sm text-muted-foreground">الأغلبية تُقصي لاعباً. التعادل لا يُقصي أحداً.</p>

      <div className="mt-5">
        <TargetPicker players={alive} excludeId={me?.id} selectedId={view.myVoteId} onPick={onVote} busy={busy} />
      </div>

      <p className="mt-4 text-xs text-muted-foreground">
        {voted ? `صوتك الحالي لـ ${voted.display_name}. يمكنك تغييره.` : "لم تصوّت بعد."}
      </p>
    </div>
  );
}