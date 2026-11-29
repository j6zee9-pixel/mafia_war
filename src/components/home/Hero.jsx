/**
 * Hero.jsx
 * القسم الرئيسي للصفحة الرئيسية مع تصميم محسّن وتأثيرات بصرية.
 * إزالة صورة Base44 واستبدالها بتصميم纯 CSS مع تأثيرات متحركة.
 */

import { Play, Plus, Ticket, ShieldCheck, Users, Clock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STATS = [
  { value: "5–15", label: "لاعباً في الغرفة" },
  { value: "6", label: "أحرف لرمز الدعوة" },
  { value: "5", label: "أدوار قابلة للتوسّع" },
];

const FEATURE_GRID = [
  {
    icon: ShieldCheck,
    title: "أدوار سرّية",
    text: "مافيا، طبيب، محقق، قناص، وقروي.",
  },
  {
    icon: Users,
    title: "لعب جماعي",
    text: "من 5 إلى 15 لاعباً في غرفة واحدة.",
  },
  {
    icon: Clock,
    title: "ليلي ونهاري",
    text: "جولات سريعة وممتعة مع مؤقتات ديناميكية.",
  },
  {
    icon: Sparkles,
    title: "بدون تسجيل",
    text: "ابدأ بلعب كضيف فوراً، أو أنشئ حساباً.",
  },
];

export default function Hero({ onCreate, onJoin }) {
  return (
    <section className="relative isolate overflow-hidden border-b border-border/60 bg-background">
      {/* الخلفية المتحركة */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background to-primary/5" />
        <div
          className="absolute -top-[20%] start-[-10%] h-[500px] w-[500px] rounded-full bg-primary/20 blur-[140px] animate-pulse"
          style={{ animationDelay: "0s" }}
        />
        <div
          className="absolute -bottom-[20%] end-[-10%] h-[500px] w-[500px] rounded-full bg-accent/20 blur-[140px] animate-pulse"
          style={{ animationDelay: "2s" }}
        />
        <div
          className="absolute top-[40%] start-[40%] h-[300px] w-[300px] rounded-full bg-secondary/30 blur-[100px] animate-pulse"
          style={{ animationDelay: "4s" }}
        />
      </div>

      <div className="mx-auto max-w-6xl px-5 pb-24 pt-20 sm:pb-32 sm:pt-28">
        <div className="max-w-2xl animate-rise">
          <span className={cn(
            "inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/5 px-3 py-1 text-xs tracking-wide text-accent animate-bounce",
            "animation-delay-1000"
          )}>
            <Play className="h-3 w-3" />
            لعبة الاستنتاج الجماعية
          </span>

          <h1 className="mt-6 text-balance text-5xl leading-[1.15] text-foreground sm:text-6xl font-display">
            بينكم من <span className="text-primary">يكذب</span>
          </h1>

          <p className="mt-5 max-w-xl text-balance text-base leading-relaxed text-muted-foreground sm:text-lg">
            غرفة واحدة، أدوار سرّية، وبلد صغير يحاول الوصول إلى الحقيقة قبل الفجر. اجمع أصدقاءك،
            وزّع الأدوار، وابدأ أول ليلة.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button size="lg" onClick={onCreate} className="glow-primary gap-2 text-base font-medium">
              <Plus className="h-4 w-4" />
              إنشاء غرفة
            </Button>
            <Button size="lg" variant="outline" onClick={onJoin} className="gap-2 border-border/80 text-base font-medium">
              <Ticket className="h-4 w-4" />
              الانضمام برمز
            </Button>
          </div>

          <p className="mt-4 text-xs text-muted-foreground">
            لا تحتاج إلى حساب — يكفي اسم مستعار واحد.
          </p>

          <dl className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-border/60 pt-6">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <dt className="text-2xl font-display font-bold text-foreground">{stat.value}</dt>
                <dd className="mt-1 text-[11px] leading-snug text-muted-foreground">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* شبكة الميزات */}
        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURE_GRID.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className={cn(
                  "panel rounded-2xl p-6 text-center hover:border-accent/40 transition-all duration-300 group",
                  "animate-fade-in-up"
                )}
              >
                <div className="mx-auto mb-4">
                  <div className={cn(
                    "h-12 w-12 rounded-xl flex items-center justify-center mx-auto",
                    "bg-primary/10 border border-primary/20 text-primary"
                  )}>
                    <Icon className="h-6 w-6" />
                  </div>
                </div>
                <h3 className="text-lg font-display font-semibold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {feature.text}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
