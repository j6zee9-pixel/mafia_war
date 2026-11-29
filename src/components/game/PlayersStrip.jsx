/**
 * PlayersStrip.jsx
 * عرض اللاعبين مع تصميم بطاقات محسّن وتأثيرات بصرية للحالة (ميت، حي، أنا، مضيف).
 */

import { Skull, Crown, ShieldCheck, User } from "lucide-react";
import { cn } from "@/lib/utils";

export default function PlayersStrip({ players, playerId }) {
  return (
    <div className="panel rounded-2xl p-5">
      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">اللاعبون</p>
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
        {players.map((player) => {
          const isMe = player.id === playerId;
          const isEmoji = player.avatar && player.avatar.length <= 4;
          const alive = player.is_alive;

          return (
            <div
              key={player.id}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-xl border p-2 transition-all duration-300",
                !alive
                  ? "border-border/50 bg-secondary/10 text-muted-foreground opacity-60"
                  : isMe
                    ? "border-accent/50 bg-accent/10 shadow-[0_0_15px_hsl(var(--accent)/0.3)]"
                    : "border-border/70 bg-secondary/30 hover:bg-secondary/40"
              )}
            >
              {player.is_host && <Crown className="h-3 w-3 text-accent absolute -top-1 -right-1" />}
              {!alive && <Skull className="h-3 w-3 text-muted-foreground absolute -top-1 -right-1" />}
              <div className="h-9 w-9 rounded-full flex items-center justify-center border mb-1">
                {isEmoji ? (
                  <span className="text-lg">{player.avatar}</span>
                ) : (
                  <div className="h-6 w-6 rounded-full bg-border/50 flex items-center justify-center text-xs font-bold text-foreground">
                    {player.display_name?.slice(0, 1).toUpperCase()}
                  </div>
                )}
              </div>
              <span className="text-xs font-medium truncate w-full text-center">
                {player.display_name}
              </span>
              {!alive && <span className="text-[10px] text-muted-foreground">ميت</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
