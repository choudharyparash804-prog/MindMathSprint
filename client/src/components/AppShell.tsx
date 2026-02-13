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
              <div className="flex items-start gap-3">
                <div className="relative">
                  <div className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-primary/40 via-accent/20 to-transparent blur" />
                  <div className="relative rounded-2xl border border-border/60 bg-background/20 p-3 soft-inset">
                    <Brain className="h-6 w-6 text-primary" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-lg sm:text-xl tracking-wide">
                      MathSprint India
                    </span>
                    <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-border/60 bg-background/20 px-2.5 py-1 text-xs text-muted-foreground">
                      <Flame className="h-3.5 w-3.5 text-accent" />
                      Mental Math Arena
                    </span>
                  </div>
                  {headline ? (
                    <div className="mt-1 text-xl sm:text-2xl md:text-3xl font-extrabold">
                      {headline}
                    </div>
                  ) : null}
                  {subhead ? (
                    <div className="mt-1 text-sm sm:text-base text-muted-foreground max-w-2xl">
                      {subhead}
                    </div>
                  ) : null}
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

            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-2">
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
                      "hover:-translate-y-0.5 hover:shadow-[0_16px_60px_hsl(var(--primary)/0.12)]",
                      active && "border-primary/40 neon-ring bg-background/22"
                    )}
                  >
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="absolute -right-8 -top-10 h-24 w-24 rounded-full bg-primary/18 blur-2xl" />
                      <div className="absolute -left-10 -bottom-10 h-24 w-24 rounded-full bg-accent/14 blur-2xl" />
                    </div>
                    <div className="relative flex items-center gap-2.5">
                      <div
                        className={cn(
                          "rounded-xl border border-border/60 bg-background/15 p-2 transition-colors duration-300",
                          active ? "border-primary/40 bg-primary/10" : "group-hover:bg-background/20"
                        )}
                      >
                        <Icon className={cn("h-4 w-4", active ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
                      </div>
                      <div className="leading-tight">
                        <div className={cn("text-sm font-semibold", active ? "text-foreground" : "text-foreground/90")}>
                          {item.label}
                        </div>
                        <div className="text-xs text-muted-foreground hidden sm:block">
                          {item.label === "Play"
                            ? "Modes & challenges"
                            : item.label === "Stats"
                              ? "Progress & highs"
                              : item.label === "Topics"
                                ? "Practice lanes"
                                : "Controls"}
                        </div>
                      </div>
                      {item.label === "Stats" ? (
                        <BarChart3 className="ml-auto hidden sm:block h-4 w-4 text-muted-foreground/70 group-hover:text-muted-foreground" />
                      ) : null}
                    </div>

                    {active ? (
                      <motion.div
                        layoutId="active-nav"
                        className="absolute inset-0 rounded-2xl"
                        style={{
                          boxShadow:
                            "inset 0 0 0 1px hsl(var(--primary) / 0.22), inset 0 0 80px hsl(var(--primary) / 0.08)",
                        }}
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    ) : null}
                  </Link>
                );
              })}
            </div>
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
                <span className="h-2 w-2 rounded-full bg-primary/80 shadow-[0_0_16px_hsl(var(--primary)/0.45)]" />
                Live UI
              </span>
              <span className="hidden sm:inline text-muted-foreground/70">•</span>
              <span className="text-muted-foreground/80">MathSprint India</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
