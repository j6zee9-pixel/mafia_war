import { PHASE_META } from "@/lib/game-phases";
import { cn } from "@/lib/utils";
import Notice from "./Notice";
import TargetPicker from "./TargetPicker";

export default function NightPanel({ view, me, busy, onAction }) {
  const meta = PHASE_META[view.room.phase];
  const isActor = Boolean(me?.is_alive && view.myRole?.role_key === meta?.role);

  if (!meta) return null;

  if (!isActor) {
    return <Notice title={meta.label} text={meta.waiting} />;
  }

  const alive = view.players.filter((player) => player.is_alive);
  const selected = view.players.find((player) => player.id === view.myTargetId);

  return (
    <div className="panel rounded-2xl p-6">
      <p className="text-xs text-muted-foreground">{meta.label}</p>
      <h2 className="mt-2 font-display text-2xl text-foreground">{meta.prompt}</h2>
      {view.myRole?.description && (
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{view.myRole.description}</p>
      )}

      <div className="mt-5">
        <TargetPicker
          players={alive}
          excludeId={view.myRole?.role_key === "doctor" ? null : me?.id}
          selectedId={view.myTargetId}
          onPick={onAction}
          busy={busy}
        />
      </div>

      <p className={cn("mt-4 text-xs", selected ? "text-accent" : "text-muted-foreground")}>
        {selected
          ? `اخترت: ${selected.display_name}. يمكنك التغيير قبل انتهاء الوقت.`
          : "لم تختر بعد. ستمر المرحلة بدون حركة منك إذا انتهى الوقت."}
      </p>
    </div>
  );
}