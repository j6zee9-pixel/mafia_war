import { useState } from "react";
import { GAME_MODE_LIST } from "@/lib/game-phases";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

export default function CreateRoomDialog({ open, onOpenChange, onCreate, loading = false }) {
  const [maxPlayers, setMaxPlayers] = useState(10);
  const [mode, setMode] = useState("classic");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="panel border-border/70 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">إنشاء غرفة</DialogTitle>
          <DialogDescription>اختر تصنيف اللعبة وعدد اللاعبين، ثم شارك رمز الغرفة مع أصدقائك.</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-2">
          <div>
            <p className="text-xs text-muted-foreground">تصنيف الغرفة</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {GAME_MODE_LIST.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setMode(item.key)}
                  className={cn(
                    "rounded-xl border p-3 text-center transition",
                    mode === item.key
                      ? "border-accent/70 bg-accent/10"
                      : "border-border/70 bg-secondary/30 hover:border-accent/40"
                  )}
                >
                  <span className="block text-sm font-semibold text-foreground">{item.label}</span>
                  <span className="mt-1 block text-[10px] text-muted-foreground">{item.tagline}</span>
                  <span className="mt-1 block text-[9px] text-muted-foreground">{item.hint}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border/70 bg-secondary/30 p-6 text-center">
            <p className="text-xs text-muted-foreground">الحد الأقصى للاعبين</p>
            <p className="mt-2 font-display text-5xl text-foreground">{maxPlayers}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">الحد الأدنى لبدء اللعبة 5 لاعبين</p>
          </div>

          <Slider
            min={5}
            max={15}
            step={1}
            value={[maxPlayers]}
            onValueChange={(value) => setMaxPlayers(value[0])}
            aria-label="عدد اللاعبين"
          />

          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>5</span>
            <span>10</span>
            <span>15</span>
          </div>

          <Button className="w-full" size="lg" onClick={() => onCreate({ maxPlayers, mode })} disabled={loading}>
            {loading ? "جارٍ إنشاء الغرفة…" : "إنشاء الغرفة"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}