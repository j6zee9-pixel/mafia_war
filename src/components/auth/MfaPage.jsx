import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

// Simple MFA page placeholder (Base44 MFA removed).
export function MfaPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-md bg-card rounded-2xl shadow-sm border border-border p-8 text-center">
        <Loader2 className="mx-auto w-8 h-8 animate-spin text-muted-foreground mb-4" />
        <h1 className="text-xl font-bold text-foreground mb-2">المصادقة متعددة العوامل</h1>
        <p className="text-sm text-muted-foreground mb-6">هذه الميزة غير متوفرة في النسخة الحالية. سيتم إضافتها في مراحل قادمة.</p>
        <Button onClick={() => {
          if (typeof window !== "undefined") window.location.href = "/";
        }} className="w-full h-12">
          العودة إلى الرئيسية
        </Button>
      </div>
    </div>
  );
}
