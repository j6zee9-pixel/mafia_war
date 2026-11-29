import { Crosshair, Eye, ShieldCheck, Skull, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const ROLES = [
  {
    key: "mafia",
    name: "مافيا",
    team: "المافيا",
    icon: Skull,
    text: "تختار ضحيتها كل ليلة، وتُضلّل النقاش في النهار.",
    tone: "text-primary border-primary/30 bg-primary/10",
  },
  {
    key: "doctor",
    name: "طبيب",
    team: "البلدة",
    icon: ShieldCheck,
    text: "يحمي لاعباً واحداً كل ليلة من محاولة القتل.",
    tone: "text-emerald-300 border-emerald-400/25 bg-emerald-400/10",
  },
  {
    key: "detective",
    name: "محقق",
    team: "البلدة",
    icon: Eye,
    text: "يتحقق من حقيقة لاعب واحد كل ليلة: بريء أم مافيا.",
    tone: "text-sky-300 border-sky-400/25 bg-sky-400/10",
  },
  {
    key: "sniper",
    name: "قناص",
    team: "البلدة",
    icon: Crosshair,
    text: "يملك رصاصة واحدة قد تحسم اللعبة في اللحظة الحاسمة.",
    tone: "text-accent border-accent/30 bg-accent/10",
  },
  {
    key: "villager",
    name: "قروي",
    team: "البلدة",
    icon: Users,
    text: "لا يملك سلاحاً غير صوته في التصويت.",
    tone: "text-muted-foreground border-border bg-secondary/40",
  },
];

export default function RolesSection() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-3xl text-foreground sm:text-4xl">الأدوار</h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
            تُوزّع الأدوار تلقائياً عند بدء اللعبة، بثلث اللاعبين تقريباً في فريق المافيا. كل دور يضيف طبقة جديدة من
            الشك.
          </p>
        </div>
        <span className="text-xs text-muted-foreground">النظام قابل للتوسّع بأدوار جديدة</span>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ROLES.map((role) => (
          <article
            key={role.key}
            className="group panel rounded-2xl p-6 transition duration-300 hover:-translate-y-1 hover:border-accent/30"
          >
            <div className="flex items-start justify-between">
              <span className={cn("grid h-11 w-11 place-items-center rounded-xl border", role.tone)}>
                <role.icon className="h-5 w-5" />
              </span>
              <span className="rounded-full border border-border/70 px-2.5 py-1 text-[10px] text-muted-foreground">
                {role.team}
              </span>
            </div>
            <h3 className="mt-5 text-xl text-foreground">{role.name}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{role.text}</p>
          </article>
        ))}

        <article className="rounded-2xl border border-dashed border-border/70 p-6">
          <h3 className="text-xl text-foreground">أدوار قادمة</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            الكيان المنفصل للأدوار يسمح بإضافة أدوار جديدة مثل الحكيم أو الجاسوس دون تغيير منطق اللعبة.
          </p>
        </article>
      </div>
    </section>
  );
}