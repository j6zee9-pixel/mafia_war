import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export const GUEST_AVATARS = ["🎩", "🕵️", "🐺", "🃏", "🕯️", "🗡️", "🦉", "🌹"];

export default function GuestDialog({ open, onOpenChange, onSubmit, initialName = "", initialAvatar = "🎩" }) {
  const [name, setName] = useState(initialName);
  const [avatar, setAvatar] = useState(initialAvatar);
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const clean = name.trim();
    if (clean.length < 2) {
      setError("اكتب اسماً من حرفين على الأقل");
      return;
    }
    setError("");
    onSubmit({ name: clean, avatar });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="panel border-border/70 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">العب كضيف</DialogTitle>
          <DialogDescription>اختر اسماً مستعاراً وصورة رمزية. لن تحتاج إلى بريد أو كلمة مرور.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="guest-name">الاسم المستعار</Label>
            <Input
              id="guest-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="مثال: الظل"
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
                  className={cn(
                    "grid h-11 w-11 place-items-center rounded-xl border text-xl transition",
                    avatar === option
                      ? "border-accent/70 bg-accent/10 shadow-[0_0_0_1px_hsl(var(--accent)/0.4)]"
                      : "border-border/70 bg-secondary/30 hover:border-accent/40"
                  )}
                  aria-label={`اختيار ${option}`}
                  aria-pressed={avatar === option}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button type="submit" className="w-full" size="lg">
            متابعة
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}