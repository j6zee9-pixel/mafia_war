import { Crosshair, Eye, ShieldCheck, Skull, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const ICONS = {
  mafia: Skull,
  doctor: ShieldCheck,
  detective: Eye,
  sniper: Crosshair,
  villager: Users,
};

const TEAM = {
  mafia: { label: "فريق المافيا", tone: "border-primary/40 bg-primary/10 text-primary" },
  town: { label: "فريق البلدة", tone: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300" },
  neutral: { label: "دور محايد", tone: "border-border bg-secondary/40 text-muted-foreground" },
};

export default function RoleCard({ role }) {
  const Icon = ICONS[role.role_key] || Users;
  const team = TEAM[role.team] || TEAM.neutral;

  return (
    <div className="panel rounded-2xl p-6">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">دورك في هذه الجولة</p>
        <span className={cn("rounded-full border px-2.5 py-1 text-[11px]", team.tone)}>{team.label}</span>
      </div>

      <div className="mt-5 flex items-center gap-4">
        <span className={cn("grid h-14 w-14 place-items-center rounded-2xl border", team.tone)}>
          <Icon className="h-7 w-7" />
        </span>
        <div>
          <h3 className="font-display text-3xl text-foreground">{role.role_name}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{role.description}</p>
        </div>
      </div>

      <p className="mt-5 rounded-xl border border-border/60 bg-secondary/30 p-3 text-xs leading-relaxed text-muted-foreground">
        دورك سرّي. لا تشاركه مع أحد، واستخدم قدرته في مرحلته الخاصة أثناء الليل.
      </p>
    </div>
  );
}