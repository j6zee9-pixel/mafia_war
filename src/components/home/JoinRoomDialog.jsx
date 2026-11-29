import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function JoinRoomDialog({ open, onOpenChange, onJoin, loading = false }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const clean = code.trim().toUpperCase();
    if (clean.length !== 6) {
      setError("رمز الغرفة يتكوّن من 6 أحرف");
      return;
    }
    setError("");
    onJoin(clean);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="panel border-border/70 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">الانضمام لغرفة</DialogTitle>
          <DialogDescription>أدخل رمز الغرفة الذي شاركه معك المضيف.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 py-2">
          <Input
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))}
            placeholder="ABC123"
            inputMode="text"
            autoComplete="off"
            dir="ltr"
            className="h-16 bg-secondary/40 text-center font-mono text-3xl tracking-[0.4em]"
            aria-label="رمز الغرفة"
          />
          {error && <p className="text-center text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? "جارٍ الانضمام…" : "انضمام"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}