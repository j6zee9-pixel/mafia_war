import { Crown } from "lucide-react";
import { cn } from "@/lib/utils";

function PlayerAvatar({ player }) {
  const isEmoji = player.avatar && player.avatar.length <= 4;
  return (
    <span className="grid h-12 w-12 place-items-center rounded-full border border-border/70 bg-secondary/50 text-lg">
      {isEmoji ? player.avatar : player.display_name?.slice(0, 1)}
    </span>
  );
}

export default function PlayerGrid({ players, maxPlayers, meId }) {
  const emptySeats = Math.max(0, (maxPlayers || 0) - players.length);

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {players.map((player) => (
        <div
          key={player.id}
          className={cn(
            "flex items-center gap-3 rounded-xl border p-3 transition",
            player.id === meId
              ? "border-accent/50 bg-accent/5"
              : "border-border/70 bg-card/60 hover:border-border"
          )}
        >
          <PlayerAvatar player={player} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">
              {player.display_name}
              {player.id === meId && <span className="ms-2 text-[10px] text-accent">أنت</span>}
            </p>
            <p className="text-[11px] text-muted-foreground">المقعد {player.seat}</p>
          </div>
          {player.is_host && (
            <span className="flex items-center gap-1 rounded-full border border-accent/30 bg-accent/10 px-2 py-1 text-[10px] text-accent">
              <Crown className="h-3 w-3" />
              المضيف
            </span>
          )}
        </div>
      ))}

      {Array.from({ length: emptySeats }).map((_, index) => (
        <div
          key={`empty-${index}`}
          className="flex items-center gap-3 rounded-xl border border-dashed border-border/50 p-3 opacity-60"
        >
          <span className="grid h-12 w-12 place-items-center rounded-full border border-dashed border-border/60 text-muted-foreground">
            ؟
          </span>
          <p className="text-sm text-muted-foreground">مقعد فارغ</p>
        </div>
      ))}
    </div>
  );
}