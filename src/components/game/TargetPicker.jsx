import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export default function TargetPicker({ players, excludeId, selectedId, onPick, busy, label }) {
  const options = players.filter((player) => player.id !== excludeId);

  return (
    <div>
      {label && <p className="mb-3 text-xs text-muted-foreground">{label}</p>}
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((player) => {
          const selected = player.id === selectedId;
          const isEmoji = player.avatar && player.avatar.length <= 4;
          return (
            <button
              key={player.id}
              type="button"
              disabled={busy}
              onClick={() => onPick(player.id)}
              className={cn(
                "flex items-center gap-3 rounded-xl border p-3 text-start transition disabled:opacity-60",
                selected
                  ? "border-primary/60 bg-primary/10"
                  : "border-border/70 bg-card/60 hover:border-accent/50 hover:bg-secondary/40"
              )}
            >
              <span className="grid h-9 w-9 place-items-center rounded-full border border-border/70 bg-secondary/50 text-sm">
                {isEmoji ? player.avatar : player.display_name?.slice(0, 1)}
              </span>
              <span className="flex-1 truncate text-sm text-foreground">{player.display_name}</span>
              {selected && <Check className="h-4 w-4 text-primary" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}