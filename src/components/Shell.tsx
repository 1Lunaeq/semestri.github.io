import { Link, useRouterState } from "@tanstack/react-router";
import { Bell, CalendarDays, GraduationCap, Home, Wallet } from "lucide-react";
import { useEffect, type ReactNode } from "react";

const NAV = [
  { to: "/", label: "Home", Icon: Home },
  { to: "/classes", label: "Classes", Icon: GraduationCap },
  { to: "/calendar", label: "Calendar", Icon: CalendarDays },
  { to: "/finance", label: "Finance", Icon: Wallet },
  { to: "/notifications", label: "Alerts", Icon: Bell },
] as const;

export function Shell({ children, theme }: { children: ReactNode; theme: "light" | "dark" }) {
  const path = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
  }, [theme]);

  const isActive = (to: string) => (to === "/" ? path === "/" : path.startsWith(to));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="fixed left-0 top-0 z-30 hidden h-screen w-20 flex-col items-center justify-between border-r border-border/40 bg-sidebar py-6 md:flex">
        <Link to="/" className="grid h-10 w-10 place-items-center rounded-2xl bg-foreground font-display text-lg text-background">S</Link>
        <nav className="flex flex-col items-center gap-2">
          {NAV.map(({ to, Icon, label }) => (
            <Link
              key={to}
              to={to}
              aria-label={label}
              className={`grid h-11 w-11 place-items-center rounded-full transition active:scale-90 ${
                isActive(to) ? "bg-foreground text-background" : "text-foreground/70 hover:bg-muted"
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={1.5} />
            </Link>
          ))}
        </nav>
        <div />
      </aside>

      <main className="pb-28 md:ml-20 md:pb-8">{children}</main>

      <nav className="fixed bottom-3 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full border border-border/40 bg-popover/95 px-2 py-2 shadow-lg backdrop-blur md:hidden">
        {NAV.map(({ to, Icon, label }) => (
          <Link
            key={to}
            to={to}
            aria-label={label}
            className={`grid h-11 w-11 place-items-center rounded-full transition active:scale-90 ${
              isActive(to) ? "bg-foreground text-background" : "text-foreground/70"
            }`}
          >
            <Icon className="h-5 w-5" strokeWidth={1.5} />
          </Link>
        ))}
      </nav>
    </div>
  );
}