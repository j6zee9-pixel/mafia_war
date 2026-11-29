export default function Notice({ title, text, children, tone = "default" }) {
  return (
    <div className="panel rounded-2xl p-8 text-center">
      <h2 className={tone === "danger" ? "font-display text-2xl text-primary" : "font-display text-2xl text-foreground"}>
        {title}
      </h2>
      {text && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p>}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}