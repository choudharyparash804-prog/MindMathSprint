import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export default function StatPill({
  label,
  value,
  accent = "primary",
  icon,
  testId,
}: {
  label: string;
  value: ReactNode;
  accent?: "primary" | "accent" | "emerald" | "amber";
  icon?: ReactNode;
  testId?: string;
}) {
  const accentClasses =
    accent === "accent"
      ? "from-accent/22 to-primary/10 border-accent/30"
      : accent === "emerald"
        ? "from-emerald-400/18 to-primary/10 border-emerald-400/25"
        : accent === "amber"
          ? "from-amber-400/18 to-accent/10 border-amber-400/25"
          : "from-primary/20 to-accent/8 border-primary/25";

  return (
    <div
      data-testid={testId}
      className={cn(
        "relative overflow-hidden rounded-2xl border bg-gradient-to-b px-4 py-3",
        "shadow-[0_18px_70px_hsl(0_0%_0%/0.35)]",
        "backdrop-blur-md",
        accentClasses,
      )}
    >
      <div className="pointer-events-none absolute inset-0 opacity-70">
        <div className="absolute right-[-28px] top-[-28px] h-24 w-24 rounded-full bg-white/6 blur-2xl" />
        <div className="absolute left-[-30px] bottom-[-30px] h-24 w-24 rounded-full bg-white/6 blur-2xl" />
      </div>

      <div className="relative flex items-center gap-3">
        {icon ? (
          <div className="grid h-10 w-10 place-items-center rounded-2xl border border-border/60 bg-background/10 soft-inset">
            {icon}
          </div>
        ) : null}
        <div className="min-w-0">
          <div className="text-xs text-muted-foreground">{label}</div>
          <div className="text-lg font-extrabold tracking-tight truncate">
            {value}
          </div>
        </div>
      </div>
    </div>
  );
}
