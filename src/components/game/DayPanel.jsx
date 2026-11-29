import { Eye, Moon, Skull } from "lucide-react";

export default function DayPanel({ view }) {
  const dead = view.players.filter((player) => !player.is_alive);

  return (
    <div className="panel rounded-2xl p-6">
      <div className="flex items-center gap-2 text-accent">
        <Moon className="h-4 w-4 rotate-180" />
        <p className="text-xs">أشرقت الشمس</p>
      </div>

      <h2 className="mt-3 font-display text-2xl text-foreground">نتائج الليل</h2>
      <p className="mt-3 rounded-xl border border-border/60 bg-secondary/30 p-4 text-sm leading-relaxed text-foreground">
        {view.room.last_result || "لم يحدث شيء يُذكر هذه الليلة."}
      </p>

      {view.checks?.length > 0 && (
        <div className="mt-4 rounded-xl border border-sky-400/30 bg-sky-400/5 p-4">
          <p className="flex items-center gap-2 text-xs text-sky-300">
            <Eye className="h-3.5 w-3.5" />
            نتيجة تحقيقك
          </p>
          {view.checks.map((check, index) => (
            <p key={index} className="mt-2 text-sm text-foreground">
              {check.target_name}: <span className="font-semibold">{check.result}</span>
            </p>
          ))}
        </div>
      )}

      {dead.length > 0 && (
        <div className="mt-4">
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <Skull className="h-3.5 w-3.5" />
            خارج اللعبة
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {dead.map((player) => (
              <span
                key={player.id}
                className="rounded-full border border-border/60 bg-secondary/30 px-3 py-1 text-xs text-muted-foreground line-through"
              >
                {player.display_name}
              </span>
            ))}
          </div>
        </div>
      )}

      <p className="mt-5 text-xs text-muted-foreground">استعدّوا للتصويت بعد قليل…</p>
    </div>
  );
}