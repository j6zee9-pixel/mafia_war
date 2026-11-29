import { Lock, LogIn, Mail } from "lucide-react";
import { useState } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, AuthLink, OrDivider, SubmitButton } from "@/components/auth/parts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { simpleStorage } from "@/lib/simple-storage";
import { safeReturnTo } from "@/lib/authReturnTo";

// The /login page. ?returnTo= is where the visitor goes after signing in.
export function LoginPage() {
  const returnTo = safeReturnTo();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const users = await simpleStorage.User.filter({ email });
      if (!users.length) {
        setError("البريد الإلكتروني أو كلمة المرور غير صحيحة");
        setBusy(false);
        return;
      }

      const user = users[0];
      // In production, compare hashed passwords. Here we compare directly for simplicity.
      if (user.password !== password) {
        setError("البريد الإلكتروني أو كلمة المرور غير صحيحة");
        setBusy(false);
        return;
      }

      await simpleStorage.simpleAuth.setUser(user);
      toast.success("مرحباً بعودتك");
      window.location.href = returnTo;
    } catch (err) {
      setError(err.message || "تعذّر تسجيل الدخول");
      setBusy(false);
    }
  }

  return (
    <AuthLayout icon={LogIn} title="أهلاً بعودتك" subtitle="سجّل الدخول إلى حسابك">
      <OrDivider />
      <AuthError>{error}</AuthError>
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="login-email">البريد الإلكتروني</Label>
          <div className="relative">
            <Mail className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="login-email" type="email" autoComplete="email" autoFocus placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 ps-10" required />
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="login-password">كلمة المرور</Label>
            <AuthLink to="/forgot-password" returnTo={returnTo} className="text-xs text-primary hover:underline">
              نسيت كلمة المرور؟
            </AuthLink>
          </div>
          <div className="relative">
            <Lock className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="login-password" type="password" autoComplete="current-password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 ps-10" required />
          </div>
        </div>
        <SubmitButton busy={busy} busyLabel="جارٍ الدخول…">
          دخول
        </SubmitButton>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        ليس لديك حساب؟{" "}
        <AuthLink to="/register" returnTo={returnTo}>
          أنشئ حساباً
        </AuthLink>
      </p>
    </AuthLayout>
  );
}
