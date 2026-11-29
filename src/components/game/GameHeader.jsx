/**
 * GameHeader.jsx
 * رأس شاشة اللعبة مع عداد زمني محسّن، تأثيرات بصرية للمراحل، ومؤشر الحالة.
 */

import { PauseCircle, Volume2, VolumeX, Skull, Sun, Moon, Clock, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PHASE_META } from "@/lib/game-phases";
import { cn } from "@/lib/utils";

const PHASE_ICONS = {
  mafia: Moon,
  doctor: Moon,
  detective: Moon,
  sniper: Moon,
  day: Sun,
  voting: Clock,
  vote_result: AlertTriangle,
  resolve: Clock,
  ended: Skull,
  lobby: Clock,
};

const PHASE_COLORS = {
  mafia: "text-primary",
  doctor: "text-primary",
  detective: "text-primary",
  sniper: "text-primary",
  day: "text-emerald-400",
  voting: "text-accent",
  vote_result: "text-primary",
  resolve: "text-muted-foreground",
  ended: "text-destructive",
  lobby: "text-muted-foreground",
};

export default function GameHeader({ room, left, muted, onToggleMute }) {
  const meta = PHASE_META[room.phase] || PHASE_META.lobby;
  const Icon = PHASE_ICONS[room.phase] || Clock;
  const colorClass = PHASE_COLORS[room.phase] || "text-muted-foreground";
  const urgent = left <= 5 && !room.paused;
  const isNight = ["mafia", "doctor", "detective", "sniper"].includes(room.phase);

  return (
    <div className={cn("panel rounded-2xl p-5 relative overflow-hidden", isNight ? "border-primary/20" : "border-border/60")}>
      {/* خلفية ليلية نهارية */}
      {isNight && (
        <div className="absolute inset-0 bg-primary/5 pointer-events-none" />
      )}

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center", colorClass, "bg-border/30 border border-border/40")}>
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{room.paused ? "مجمّد — الجولة" : "الجولة"}</p>
            <h1 className={cn("mt-1 font-display text-2xl text-foreground", colorClass)}>{meta.label}</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-end min-w-[70px]">
            <p className="text-[11px] text-muted-foreground uppercase tracking-wider">
              {room.paused ? "مجمّد" : "الوقت المتبقي"}
            </p>
            <p
              className={cn(
                "font-mono text-4xl tabular-nums font-bold",
                room.paused ? "text-muted-foreground" : urgent ? "text-primary animate-pulse" : "text-accent"
              )}
            >
              {String(left).padStart(2, "0")}
            </p>
          </div>

          <div className="h-8 w-px bg-border/40 hidden sm:block" />

          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleMute}
            aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
            className={cn(muted ? "text-muted-foreground" : "text-foreground")}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {room.paused && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-accent/30 bg-accent/5 p-3 text-xs text-accent animate-pulse">
          <PauseCircle className="h-4 w-4 animate-pulse" />
          <span>المؤقت مجمّد لأن {room.paused_player_name || "أحد اللاعبين"} غير متصل.</span>
        </div>
      )}

      {/* شريط تقدم المرحلة */}
      <div className="mt-4 h-1.5 rounded-full bg-border/40 overflow-hidden">
        <div
          className={cn(
            "h-full transition-all duration-1000 ease-linear",
            urgent ? "bg-primary animate-pulse" : "bg-accent"
          )}
          style={{ width: `${Math.max(0, Math.min(100, (left / 60) * 100))}%` }}
        />
      </div>
    </div>
  );
}
