import { createFileRoute, Outlet } from "@tanstack/react-router";
import GameNotifications from "@/components/GameNotifications";
import SiteHeader from "@/components/SiteHeader";

export const Route = createFileRoute("/_site")({
  component: SiteLayout,
});

function SiteLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <GameNotifications />
      <footer className="border-t border-border/60 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 text-xs text-muted-foreground sm:flex-row">
          <span>مافيا — لعبة استنتاج جماعية عبر الإنترنت</span>
          <span>من 5 إلى 15 لاعباً في الغرفة</span>
        </div>
      </footer>
    </div>
  );
}