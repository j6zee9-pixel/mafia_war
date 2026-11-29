import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Download, LogOut, Users } from "lucide-react";
import Brand from "@/components/Brand";
import GuestDialog from "@/components/GuestDialog";
import { Button } from "@/components/ui/button";
import { useSimpleAuth } from "@/lib/simple-auth";
import { useIdentity } from "@/lib/identity";
import { usePresence } from "@/lib/usePresence";
import { usePwa } from "@/lib/pwa";

function IdentityChip({ identity }) {
  return (
    <span className="flex items-center gap-2 rounded-full border border-border/70 bg-secondary/40 py-1 pe-3 ps-1">
      <span className="grid h-7 w-7 place-items-center rounded-full bg-primary/20 text-sm">
        {identity.type === "guest" ? identity.avatar : identity.name.slice(0, 1)}
      </span>
      <span className="max-w-[9rem] truncate text-sm">{identity.name}</span>
    </span>
  );
}

export default function SiteHeader() {
  const { identity, isLoading, saveGuest } = useIdentity();
  const { user, logout } = useSimpleAuth();
  const [guestOpen, setGuestOpen] = useState(false);
  usePresence(user);
  const { canInstall, install } = usePwa();

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <div className="flex items-center gap-8">
          <Link to="/" aria-label="الصفحة الرئيسية">
            <Brand />
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <Link to="/" className="transition hover:text-foreground" activeProps={{ className: "text-foreground" }}>
              الرئيسية
            </Link>
            {identity?.type === "user" && (
              <>
                <Link to="/friends" className="transition hover:text-foreground" activeProps={{ className: "text-foreground" }}>
                  الأصدقاء
                </Link>
                <Link to="/profile" className="transition hover:text-foreground" activeProps={{ className: "text-foreground" }}>
                  ملفي
                </Link>
              </>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {canInstall && (
            <Button variant="outline" size="sm" onClick={install} className="hidden gap-2 sm:flex">
              <Download className="h-4 w-4" />
              إضافة للشاشة
            </Button>
          )}
          {isLoading ? (
            <span className="h-9 w-28 animate-pulse rounded-full bg-secondary/50" />
          ) : identity ? (
            <>
              <IdentityChip identity={identity} />
              {identity.type === "user" ? (
                <Button variant="ghost" size="icon" onClick={() => logout()} aria-label="تسجيل الخروج">
                  <LogOut className="h-4 w-4" />
                </Button>
              ) : (
                <Button variant="ghost" size="sm" onClick={() => setGuestOpen(true)}>
                  تغيير الاسم
                </Button>
              )}
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => setGuestOpen(true)}>
                العب كضيف
              </Button>
              <Button asChild size="sm">
                <Link to="/login">
                  <Users className="me-2 h-4 w-4" />
                  دخول
                </Link>
              </Button>
            </>
          )}
        </div>
      </div>

      <GuestDialog
        open={guestOpen}
        onOpenChange={setGuestOpen}
        initialName={identity?.type === "guest" ? identity.name : ""}
        initialAvatar={identity?.type === "guest" ? identity.avatar : "🎩"}
        onSubmit={({ name, avatar }) => {
          saveGuest({
            id: identity?.type === "guest" ? identity.id : crypto.randomUUID(),
            name,
            avatar,
          });
          setGuestOpen(false);
        }}
      />
    </header>
  );
}