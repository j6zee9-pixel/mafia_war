import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Crown, Flame, Gem, Loader2, Percent, Shield, Target, Trophy, UserRound, Users } from "lucide-react";
import { toast } from "sonner";
import { simpleAuth } from "@/lib/simple-storage";
import { GUEST_AVATARS } from "@/components/GuestDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSimpleAuth } from "@/lib/simple-auth";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/profile")({
  head: () => ({ meta: [{ title: "ملفي — مافيا" }] }),
  component: ProfilePage,
});

const TIERS = [
  { min: 1, name: "مبتدئ", icon: UserRound },
  { min: 3, name: "لاعب", icon: Shield },
  { min: 5, name: "محترف", icon: Target },
  { min: 7, name: "خبير", icon: Flame },
  { min: 9, name: "أسطورة", icon: Crown },
];

function tierFor(level) {
  let current = TIERS[0];
  for (const tier of TIERS) if (level >= tier.min) current = tier;
  return current;
}

function LevelRing({ level, progress, icon: Icon }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  return (
    <div className="relative grid h-36 w-36 shrink-0 place-items-center">
      <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="hsl(var(--border))" strokeWidth="6" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="hsl(var(--accent))"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress / 100)}
          className="transition-all duration-700"
        />
      </svg>
      <div className="text-center">
        <span className="block text-[10px] tracking-wide text-muted-foreground">المستوى</span>
        <span className="block font-display text-4xl leading-none text-foreground">{level}</span>
        <Icon className="mx-auto mt-1.5 h-5 w-5 text-accent" />
      </div>
    </div>
  );
}

function ProfilePage() {
  const { user, refresh } = useSimpleAuth();
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("🎩");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.display_name || user.full_name || "");
    setAvatar(user.avatar || "🎩");
  }, [user?.id]);

  const wins = user?.wins || 0;
  const games = user?.games_played || 0;
  const points = user?.points || 0;
  const level = Math.max(1, 1 + Math.floor(wins / 2));
  const tier = tierFor(level);
  const progress = ((wins % 2) / 2) * 100;
  const winsToNext = 2 - (wins % 2);
  const winRate = games ? Math.round((wins / games) * 100) : 0;
  const TierIcon = tier.icon;

  const save = async () => {
    const clean = name.trim();
    if (clean.length < 2) {
      toast.error("اكتب اسماً من حرفين على الأقل");
      return;
    }
    setSaving(true);
    try {
      await simpleAuth.updateMe({ display_name: clean, avatar });
      await refresh();
      toast.success("تم حفظ ملفك");
    } catch {
      toast.error("تعذّر حفظ الملف");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-5 py-10">
      <section className="relative overflow-hidden rounded-3xl border border-border/70 bg-gradient-to-br from-card via-background to-primary/10 p-6 sm:p-8">
        <div className="pointer-events-none absolute -top-24 -start-16 h-56 w-56 rounded-full bg-primary/20 blur-[90px]" />
        <div className="relative flex flex-col items-center gap-6 sm:flex-row">
          <LevelRing level={level} progress={progress} icon={TierIcon} />

          <div className="min-w-0 flex-1 text-center sm:text-start">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs text-accent">
              <TierIcon className="h-3.5 w-3.5" />
              {tier.name}
            </span>
            <h1 className="mt-3 truncate font-display text-3xl text-foreground">{name || "لاعب"}</h1>
            <p className="mt-1 truncate text-sm text-muted-foreground">{user?.email}</p>

            <div className="mt-4 inline-flex items-center gap-3 rounded-2xl border border-border/70 bg-secondary/40 px-4 py-2">
              <Gem className="h-5 w-5 text-accent" />
              <span className="font-display text-2xl leading-none text-foreground">{points}</span>
              <span className="text-[11px] text-muted-foreground">نقطة</span>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "النقاط", value: points, icon: Gem },
          { label: "الانتصارات", value: wins, icon: Trophy },
          { label: "المباريات", value: games, icon: Users },
          { label: "نسبة الفوز", value: `${winRate}%`, icon: Percent },
        ].map((stat) => (
          <div key={stat.label} className="panel rounded-2xl p-4">
            <stat.icon className="h-4 w-4 text-accent" />
            <p className="mt-3 text-2xl font-semibold text-foreground">{stat.value}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </section>

      <section className="panel rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-foreground">طريقك إلى المستوى {level + 1}</p>
          <span className="text-[11px] text-muted-foreground">{winsToNext} انتصار متبقٍ</span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-border">
          <div className="h-full rounded-full bg-accent transition-all duration-700" style={{ width: `${progress}%` }} />
        </div>

        <div className="mt-6 grid grid-cols-5 gap-2">
          {TIERS.map((item) => {
            const active = item.name === tier.name;
            const reached = level >= item.min;
            return (
              <div
                key={item.name}
                className={cn(
                  "rounded-xl border p-2 text-center transition",
                  active ? "border-accent/60 bg-accent/10" : "border-border/60 bg-secondary/20"
                )}
              >
                <item.icon className={cn("mx-auto h-4 w-4", reached ? "text-accent" : "text-muted-foreground/50")} />
                <p className={cn("mt-1.5 text-[10px]", reached ? "text-foreground" : "text-muted-foreground/60")}>
                  {item.name}
                </p>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-[11px] text-muted-foreground">كل انتصارين يرفعان مستواك درجة واحدة.</p>
      </section>

      <section className="panel rounded-2xl p-6">
        <h2 className="text-lg text-foreground">تعديل الملف</h2>
        <div className="mt-4 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="display-name">الاسم الظاهر</Label>
            <Input
              id="display-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={18}
              className="bg-secondary/40"
            />
          </div>
          <div className="space-y-2">
            <Label>الصورة الرمزية</Label>
            <div className="flex flex-wrap gap-2">
              {GUEST_AVATARS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setAvatar(option)}
                  aria-pressed={avatar === option}
                  className={cn(
                    "grid h-11 w-11 place-items-center rounded-xl border text-xl transition",
                    avatar === option
                      ? "border-accent/70 bg-accent/10"
                      : "border-border/70 bg-secondary/30 hover:border-accent/40"
                  )}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
          <Button onClick={save} disabled={saving} className="gap-2">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            حفظ التغييرات
          </Button>
        </div>
      </section>
    </div>
  );
}