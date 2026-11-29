import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

// Simple MFA flow placeholder (Base44 MFA removed).
// Shows a message that MFA is not available in this version.
export function MfaFlow({ challenge, returnTo, onManage }) {
  return (
    <div className="session-record-block">
      <div className="text-center py-10">
        <Loader2 className="mx-auto w-8 h-8 animate-spin text-muted-foreground mb-4" />
        <p className="text-sm text-muted-foreground">خدمة المصادقة متعددة العوامل غير متوفرة في هذه النسخة.</p>
        <Button onClick={() => {
          if (typeof window !== "undefined") window.location.href = returnTo || "/";
        }} className="w-full h-12">
          العودة
        </Button>
      </div>
    </div>
  );
}
