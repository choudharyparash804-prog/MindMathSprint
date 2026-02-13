import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Brain, Trophy, Settings, Zap, Target, Flame, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";
import ThemeToggle from "@/components/ThemeToggle";
import SoundToggle from "@/components/SoundToggle";
import type { ReactNode } from "react";

const navItems = [
  { href: "/", label: "Play", icon: Zap },
  { href: "/stats", label: "Stats", icon: Trophy },
  { href: "/learn", label: "Topics", icon: Target },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function AppShell({
  children,
  headline,
  subhead,
  rightSlot,
}: {
  children: ReactNode;
  headline?: ReactNode;
  subhead?: ReactNode;
  rightSlot?: ReactNode;
}) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen animated-mesh">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute left-1/2 top-[-220px] h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-primary/20 blur-[80px]" />
        <div className="absolute right-[-160px] top-[90px] h-[420px] w-[420px] rounded-full bg-accent/18 blur-[90px]" />
        <div className="absolute bottom-[-220px] left-[-220px] h-[520px] w-[520px] rounded-full bg-emerald-400/10 blur-[90px]" />
      </div>

      <header className="relative z-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6">
          <div className="glass-strong grain-overlay rounded-3xl px-4 sm:px-6 py-4 sm:py-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-4">
                <div className="relative flex-shrink-0">
                  <div className="absolute -inset-1 rounded-2xl bg-primary/20 blur-[10px] dark:opacity-100 opacity-0 transition-opacity" />
                  <div className="relative rounded-2xl border border-border/60 bg-background/20 p-2.5 soft-inset flex items-center justify-center">
                    <Brain className="h-6 w-6 text-primary" />
                  </div>
                </div>
                <div className="flex flex-col justify-center">
                  <div className="flex items-center gap-3">
                    <span className="font-display font-semibold text-xl sm:text-2xl tracking-[0.03em] text-white dark:text-white leading-none">
                      MathSprint
                    </span>
                    <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-background/20 px-3 py-1 text-[10px] uppercase tracking-wider font-bold text-muted-foreground">
                      <Flame className="h-3 w-3 text-accent" />
                      Pro Prep
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-3">
                {rightSlot ? (
                  <div className="hidden lg:block">{rightSlot}</div>
                ) : null}
                <div className="flex items-center gap-2">
                  <SoundToggle />
                  <ThemeToggle />
                </div>
              </div>
            </div>

            <div className="mt-6">
              {headline || subhead ? (
                <div className="mb-6 border-l-2 border-primary/30 pl-4 py-1">
                  {headline ? (
                    <div className="text-xl sm:text-2xl font-bold tracking-tight">
                      {headline}
                    </div>
                  ) : null}
                  {subhead ? (
                    <div className="mt-1 text-sm text-muted-foreground max-w-2xl leading-relaxed">
                      {subhead}
                    </div>
                  ) : null}
                </div>
              ) : null}
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {navItems.map((item) => {
                  const active = location === item.href;
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      data-testid={`nav-${item.label.toLowerCase()}`}
                      className={cn(
                        "group relative overflow-hidden rounded-2xl border px-3 py-3 transition-all duration-300 ease-out",
                        "bg-background/15 hover:bg-background/20 border-border/60 hover:border-border",
                        "hover:-translate-y-0.5",
                        active && "border-primary/40 bg-background/22 shadow-sm"
                      )}
                    >
                      <div className="relative flex items-center gap-2.5">
                        <div
                          className={cn(
                            "rounded-xl border border-border/60 bg-background/15 p-2 transition-colors duration-300",
                            active ? "border-primary/40 bg-primary/10 text-primary" : "text-muted-foreground group-hover:text-foreground group-hover:bg-background/20"
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="leading-tight">
                          <div className={cn("text-sm font-semibold", active ? "text-foreground" : "text-foreground/90")}>
                            {item.label}
                          </div>
                        </div>
                      </div>

                      {active ? (
                        <motion.div
                          layoutId="active-nav"
                          className="absolute inset-0 border-b-2 border-primary/60 pointer-events-none"
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        />
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </header>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <div className="enter">{children}</div>
        </div>
      </main>

      <footer className="relative z-10 pb-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="glass rounded-3xl px-5 py-4 text-xs sm:text-sm text-muted-foreground flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
            <div>
              Built for speed, streaks, and precision.{" "}
              <span className="text-foreground/90 font-semibold">
                Tap fast. Think faster.
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-primary/80" />
                Live Arena
              </span>
              <span className="hidden sm:inline text-muted-foreground/70">•</span>
              <span className="text-muted-foreground/80 font-display font-medium">MathSprint</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
