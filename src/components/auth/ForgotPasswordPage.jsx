import { ArrowLeft, Mail } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthLink, SubmitButton } from "@/components/auth/parts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { safeReturnTo } from "@/lib/authReturnTo";
import { simpleStorage } from "@/lib/simple-storage";

// The /forgot-password page: simple local version (no Base44).
// Shows a generic "if an account exists" message.
export function ForgotPasswordPage() {
  const returnTo = safeReturnTo();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const users = await simpleStorage.User.filter({ email });
      if (users.length) {
        toast.success("إذا كان البريد موجوداً، سيصلك رابط إعادة تعيين كلمة المرور");
      } else {
        toast("إذا كان البريد موجوداً، سيصلك رابط إعادة تعيين كلمة المرور");
      }
      setSent(true);
    } catch {
      // Same outcome either way.
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout icon={Mail} title="إعادة تعيين كلمة المرور" subtitle="سنرسل لك رابطاً لإعادة تعيين كلمة المرور">
      {sent ? (
        <p className="text-center text-sm text-foreground">إذا كان حساب موجود بهذا البريد، سيصلك رابط إعادة تعيين كلمة المرور قريباً.</p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="forgot-email">البريد الإلكتروني</Label>
            <div className="relative">
              <Mail className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input id="forgot-email" type="email" autoComplete="email" autoFocus placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 ps-10" required />
            </div>
          </div>
          <SubmitButton busy={busy} busyLabel="جارٍ الإرسال…">
            إرسال رابط إعادة التعيين
          </SubmitButton>
        </form>
      )}
      <p className="mt-6 text-center text-sm text-muted-foreground">
        <AuthLink to="/login" returnTo={returnTo}>
          <ArrowLeft className="mr-1 inline h-3 w-3" aria-hidden="true" />
          العودة إلى تسجيل الدخول
        </AuthLink>
      </p>
    </AuthLayout>
  );
}
