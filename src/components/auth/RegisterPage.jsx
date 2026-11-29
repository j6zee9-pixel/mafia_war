import { Lock, Mail, UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { simpleStorage, simpleAuth } from "@/lib/simple-storage";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, AuthLink, OrDivider, SubmitButton } from "@/components/auth/parts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { safeReturnTo } from "@/lib/authReturnTo";

/**
 * The /register page: simple local registration (no Base44).
 * Creates a user account in localStorage and signs them in directly.
 */
export function RegisterPage() {
  const returnTo = safeReturnTo();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [step, setStep] = useState("form");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function register(e) {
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
      const users = await simpleStorage.User.filter({ email });
      if (users.length) {
        setError("هذا البريد مستخدم بالفعل، يرجى تسجيل الدخول");
        setBusy(false);
        return;
      }

      const user = {
        id: crypto.randomUUID(),
        email,
        display_name: email.split("@")[0],
        created_date: new Date().toISOString(),
      };
      await simpleStorage.User.create(user);
      await simpleAuth.setUser(user);

      toast.success("تم إنشاء الحساب بنجاح");
      window.location.href = returnTo;
    } catch (err) {
      setError(err.message || "تعذّر إنشاء الحساب");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout icon={UserPlus} title="أنشئ حسابك" subtitle="سجّل للبدء في اللعب">
      <OrDivider />
      <AuthError>{error}</AuthError>
      <form onSubmit={register} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="register-email">البريد الإلكتروني</Label>
          <div className="relative">
            <Mail className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="register-email" type="email" autoComplete="email" autoFocus placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 ps-10" disabled={busy} required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="register-password">كلمة المرور</Label>
          <div className="relative">
            <Lock className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="register-password" type="password" autoComplete="new-password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 ps-10" disabled={busy} required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="register-confirm">تأكيد كلمة المرور</Label>
          <div className="relative">
            <Lock className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="register-confirm" type="password" autoComplete="new-password" placeholder="••••••••" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="h-12 ps-10" disabled={busy} required />
          </div>
        </div>
        <SubmitButton busy={busy} busyLabel="جارٍ إنشاء الحساب…">
          إنشاء حساب
        </SubmitButton>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        لديك حساب بالفعل؟{" "}
        <AuthLink to="/login" returnTo={returnTo}>
          دخول
        </AuthLink>
      </p>
    </AuthLayout>
  );
}
