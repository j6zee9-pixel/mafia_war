import { Link } from "@tanstack/react-router";
import { AlertTriangle, Lock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { simpleStorage } from "@/lib/simple-storage";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, SubmitButton } from "@/components/auth/parts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// The /reset-password page: simple local version (no Base44).
export function ResetPasswordPage() {
  const token = new URLSearchParams(window.location.search).get("token");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("كلمتا المرور غير متطابقتين");
      return;
    }
    if (password.length < 6) {
      setError("كلمة المرور يجب أن تكون 6 أحرف على الأقل");
      return;
    }
    setBusy(true);
    try {
      // In a real app, verify the token and update the password.
      // Here we just simulate success since we removed Base44.
      toast.success("تم إعادة تعيين كلمة المرور بنجاح");
      window.location.href = "/login";
    } catch (err) {
      setError(err.message || "فشل في إعادة تعيين كلمة المرور");
      setBusy(false);
    }
  }

  if (!token) {
    return (
      <AuthLayout
        icon={AlertTriangle}
        title="رابط إعادة تعيين غير صالح"
        subtitle="هذا الرابط ناقص أو غير صالح"
        footer={
          <Link to="/forgot-password" className="font-medium text-primary hover:underline">
            طلب رابط جديد
          </Link>
        }
      >
        <p className="text-center text-sm text-foreground">الرابط الذي استخدمته يبدو ناقصاً. يرجى طلب رابط إعادة تعيين كلمة مرور جديد.</p>
      </AuthLayout>
    );
  }
  return (
    <AuthLayout icon={Lock} title="كلمة مرور جديدة" subtitle="أدخل كلمة المرور الجديدة أدناه">
      <AuthError>{error}</AuthError>
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="reset-password">كلمة المرور الجديدة</Label>
          <div className="relative">
            <Lock className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="reset-password" type="password" autoComplete="new-password" autoFocus placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 ps-10" required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="reset-confirm">تأكيد كلمة المرور الجديدة</Label>
          <div className="relative">
            <Lock className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="reset-confirm" type="password" autoComplete="new-password" placeholder="••••••••" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="h-12 ps-10" required />
          </div>
        </div>
        <SubmitButton busy={busy} busyLabel="جارٍ إعادة التعيين…">
          إعادة تعيين كلمة المرور
        </SubmitButton>
      </form>
    </AuthLayout>
  );
}
