import { cn } from "@/lib/utils";

export default function Brand({ className, compact = false }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full border border-accent/40 bg-gradient-to-br from-primary/90 to-[#3a0a12] shadow-[0_0_24px_-6px_hsl(var(--primary)/0.8)]">
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-accent" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M4 10.5c0-3 3.6-5.5 8-5.5s8 2.5 8 5.5c0 2.2-1.5 3.6-3 4.4V19a1 1 0 0 1-1.4.9L12 18l-3.6 1.9A1 1 0 0 1 7 19v-4.1c-1.5-.8-3-2.2-3-4.4Z" />
          <path d="M8.5 10.2h.01M15.5 10.2h.01" strokeLinecap="round" strokeWidth="2.4" />
        </svg>
      </span>
      <span className="leading-none">
        <span className="block font-display text-xl text-foreground">مافيا</span>
        {!compact && (
          <span className="mt-1 block text-[10px] font-semibold tracking-[0.35em] text-muted-foreground">MAFIA</span>
        )}
      </span>
    </div>
  );
}