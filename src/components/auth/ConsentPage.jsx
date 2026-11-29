import { ShieldCheck } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";

// Simple consent page placeholder (Base44 MCP removed).
export default function ConsentPage() {
  return (
    <AuthLayout icon={ShieldCheck} title="الموافقة على التطبيق" subtitle="هذه الميزة غير متوفرة في النسخة الحالية">
      <p className="mb-6 text-center text-sm text-muted-foreground">
        خدمة OAuth consent الخاصة بـ Base44 تمت إزالتها. سيتم إضافة نظام المصادقة الجديد في مراحل قادمة.
      </p>
      <Button onClick={() => {
        if (typeof window !== "undefined") window.location.href = "/";
      }} className="w-full h-12">
        العودة إلى الرئيسية
      </Button>
    </AuthLayout>
  );
}
