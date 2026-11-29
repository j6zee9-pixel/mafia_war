import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ChevronDown, Loader2, Settings2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { DEFAULT_DURATIONS, DURATION_FIELDS, GAME_MODES, GAME_MODE_LIST } from "@/lib/game-phases";
import { updateRoomSettings } from "@/lib/game-server-fns";

export default function RoomSettings({ room, playerId, onSaved }) {
  const saveFn = useServerFn(updateRoomSettings);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [mode, setMode] = useState(room.mode || "classic");
  const [values, setValues] = useState(() => ({
    ...Object.fromEntries(
      DURATION_FIELDS.map((field) => [field.key, Number(room[field.key]) || DEFAULT_DURATIONS[field.key]])
    ),
    mafia_count: Number(room.mafia_count) || 0,
    sniper_enabled: room.sniper_enabled !== false,
  }));

  const applyMode = (item) => {
    setMode(item.key);
    setValues({ ...item.values });
  };

  const save = async () => {
    setSaving(true);
    try {
      const payload = Object.fromEntries(
        DURATION_FIELDS.map((field) => [field.key, Math.max(5, Math.min(180, Math.round(Number(values[field.key]) || 0)))])
      );
      payload.mafia_count = Math.max(0, Math.min(10, Math.round(Number(values.mafia_count) || 0)));
      payload.sniper_enabled = Boolean(values.sniper_enabled);
      payload.mode = mode;

      const res = await saveFn({ data: { playerId, settings: payload } });
      if (!res?.ok) {
        toast.error(res?.error || "تعذّر حفظ الإعدادات");
        return;
      }
      toast.success("تم حفظ إعدادات الغرفة");
      onSaved?.();
    } catch {
      toast.error("تعذّر حفظ الإعدادات");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="panel rounded-2xl p-5">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-3 text-start"
      >
        <span className="flex items-center gap-2 text-sm text-foreground">
          <Settings2 className="h-4 w-4 text-accent" />
          إعدادات الغرفة
        </span>
        <ChevronDown className={`h-4 w-4 text-muted-foreground transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="mt-5 space-y-6">
          <div>
            <Label className="text-xs text-muted-foreground">تصنيف اللعبة</Label>
            <div className="mt-2 flex flex-wrap gap-2">
              {GAME_MODE_LIST.map((item) => (
                <Button
                  key={item.key}
                  type="button"
                  size="sm"
                  variant={mode === item.key ? "default" : "outline"}
                  onClick={() => applyMode(item)}
                >
                  {item.label}
                </Button>
              ))}
            </div>
            <p className="mt-2 text-[10px] text-muted-foreground">{GAME_MODES[mode]?.tagline} · {GAME_MODES[mode]?.hint}</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="mafia_count" className="text-xs text-muted-foreground">
                عدد المافيا
              </Label>
              <Input
                id="mafia_count"
                type="number"
                min={0}
                max={10}
                value={values.mafia_count}
                onChange={(event) => setValues((prev) => ({ ...prev, mafia_count: event.target.value }))}
                className="bg-secondary/40"
              />
              <p className="text-[10px] text-muted-foreground">صفر يعني ثلث اللاعبين تلقائياً</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sniper_enabled" className="text-xs text-muted-foreground">
                دور القناص
              </Label>
              <div className="flex h-10 items-center gap-3 rounded-md border border-border/70 bg-secondary/30 px-3">
                <Switch
                  id="sniper_enabled"
                  checked={Boolean(values.sniper_enabled)}
                  onCheckedChange={(checked) => setValues((prev) => ({ ...prev, sniper_enabled: checked }))}
                />
                <span className="text-sm text-foreground">{values.sniper_enabled ? "مُفعّل" : "معطّل"}</span>
              </div>
            </div>
          </div>

          <div>
            <Label className="text-xs text-muted-foreground">مدة كل مرحلة (ثانية)</Label>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {DURATION_FIELDS.map((field) => (
                <div key={field.key} className="space-y-1.5">
                  <Label htmlFor={field.key} className="text-[11px] text-muted-foreground">
                    {field.label}
                  </Label>
                  <Input
                    id={field.key}
                    type="number"
                    min={5}
                    max={180}
                    value={values[field.key]}
                    onChange={(event) => setValues((prev) => ({ ...prev, [field.key]: event.target.value }))}
                    className="bg-secondary/40"
                  />
                </div>
              ))}
            </div>
          </div>

          <Button size="sm" onClick={save} disabled={saving} className="gap-2">
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            حفظ الإعدادات
          </Button>
        </div>
      )}
    </div>
  );
}