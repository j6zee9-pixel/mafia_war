const STEPS = [
  {
    title: "أنشئ غرفة",
    text: "تحصل على رمز من 6 أحرف ورابط دعوة جاهز للمشاركة مع من تريد.",
  },
  {
    title: "وزّع الأدوار",
    text: "المضيف يضغط بدء اللعبة، فتُوزّع الأدوار سرّياً على كل اللاعبين دفعة واحدة.",
  },
  {
    title: "اكشف المافيا",
    text: "ناقش، صوّت، واحمِ بلدتك جولة بعد جولة حتى آخر لاعب.",
  },
];

export default function HowToPlay() {
  return (
    <section className="border-y border-border/60 bg-secondary/20">
      <div className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="text-3xl text-foreground sm:text-4xl">كيف تُلعب</h2>
        <div className="mt-10 grid gap-8 sm:grid-cols-3">
          {STEPS.map((step, index) => (
            <div key={step.title} className="relative ps-0">
              <span className="font-display text-4xl text-primary/70">0{index + 1}</span>
              <h3 className="mt-3 text-lg text-foreground">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}