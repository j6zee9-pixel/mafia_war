import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function WelcomeDialog({ open, onClose, role, modeLabel }) {
  return (
    <Dialog open={open} onOpenChange={(value) => { if (!value) onClose(); }}>
      <DialogContent className="panel border-accent/30 text-center sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center font-display text-3xl text-foreground">بدأت اللعبة</DialogTitle>
          <DialogDescription className="text-center">
            الجولة الأولى · تصنيف {modeLabel}
          </DialogDescription>
        </DialogHeader>

        {role && (
          <div className="rounded-2xl border border-border/70 bg-secondary/30 p-5">
            <p className="text-[11px] text-muted-foreground">دورك في هذه اللعبة</p>
            <p className="mt-1 font-display text-2xl text-foreground">{role.role_name}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{role.description}</p>
          </div>
        )}

        <p className="text-xs leading-relaxed text-muted-foreground">
          التزموا الصمت، راقبوا التحركات، واحموا بلدتكم. بالتوفيق!
        </p>

        <Button className="w-full" size="lg" onClick={onClose}>
          فهمت، لنبدأ
        </Button>
      </DialogContent>
    </Dialog>
  );
}