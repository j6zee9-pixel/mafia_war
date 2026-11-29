import { Link } from "@tanstack/react-router";
import { Crown, Skull } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function GameOver({ room, players = [] }) {
  const mafiaWon = room.winner === "mafia";

  return (
    <div className="panel rounded-2xl p-8 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-accent/40 bg-accent/10">
        {mafiaWon ? <Skull className="h-7 w-7 text-primary" /> : <Crown className="h-7 w-7 text-accent" />}
      </span>

      <h2 className="mt-4 font-display text-3xl text-foreground">
        {mafiaWon ? "فازت المافيا" : "فاز أهل البلدة"}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{room.last_result || "انتهت الجولة."}</p>

      {players.length > 0 && (
        <div className="mt-6 text-start">
          <p className="text-xs text-muted-foreground">كشف الأدوار</p>
          <div className="mt-3 space-y-2">
            {players.map((player) => (
              <div
                key={player.id}
                className="flex items-center justify-between rounded-xl border border-border/60 bg-secondary/30 px-3 py-2"
              >
                <span className="flex items-center gap-2 text-sm text-foreground">
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full",
                      player.team === "mafia" ? "bg-primary" : "bg-emerald-400"
                    )}
                  />
                  {player.display_name}
                </span>
                <span
                  className={cn("text-xs", player.team === "mafia" ? "text-primary" : "text-emerald-300")}
                >
                  {player.role_name || "—"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <Button asChild className="mt-6">
        <Link to="/">العودة إلى الرئيسية</Link>
      </Button>
    </div>
  );
}