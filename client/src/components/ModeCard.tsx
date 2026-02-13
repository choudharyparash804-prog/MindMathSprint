import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export default function ModeCard({
  title,
  description,
  icon,
  badge,
  onClick,
  testId,
  tone = "primary",
  disabled,
}: {
  title: string;
  description: string;
  icon: ReactNode;
  badge?: string;
  onClick: () => void;
  testId: string;
  tone?: "primary" | "accent" | "emerald" | "amber";
  disabled?: boolean;
}) {
  const toneBg =
    tone === "accent"
      ? "from-accent/18 via-background/10 to-primary/10"
      : tone === "emerald"
        ? "from-emerald-400/14 via-background/10 to-primary/10"
        : tone === "amber"
          ? "from-amber-400/14 via-background/10 to-accent/10"
          : "from-primary/16 via-background/10 to-accent/10";

  return (
    <motion.button
      type="button"
      data-testid={testId}
      disabled={disabled}
      onClick={onClick}
      whileHover={!disabled ? { y: -4, scale: 1.01 } : undefined}
      whileTap={!disabled ? { scale: 0.99 } : undefined}
      transition={{ type: "spring", stiffness: 420, damping: 30 }}
      className={cn(
        "group relative text-left overflow-hidden rounded-3xl border p-5 sm:p-6",
        "bg-gradient-to-br",
        toneBg,
        "border-border/70 hover:border-border",
        "shadow-[0_26px_90px_hsl(0_0%_0%/0.55)]",
        "transition-all duration-300 ease-out",
        "focus-visible:focus-premium",
        "disabled:opacity-55 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:scale-100",
      )}
    >
      <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-white/7 blur-3xl" />
        <div className="absolute -left-16 -bottom-20 h-56 w-56 rounded-full bg-white/6 blur-3xl" />
      </div>

      <div className="relative flex items-start gap-4">
        <div className="grid h-12 w-12 place-items-center rounded-2xl border border-border/60 bg-background/10 soft-inset">
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <div className="text-lg sm:text-xl font-extrabold tracking-tight">
              {title}
            </div>
            {badge ? (
              <span className="rounded-full border border-border/60 bg-background/15 px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                {badge}
              </span>
            ) : null}
          </div>
          <div className="mt-1 text-sm sm:text-base text-muted-foreground">
            {description}
          </div>
        </div>
      </div>

      <div className="relative mt-5 flex items-center justify-between">
        <div className="text-xs text-muted-foreground">
          Tap to enter
        </div>
        <div className="h-10 w-10 rounded-2xl border border-border/60 bg-background/10 grid place-items-center soft-inset transition-transform duration-300 group-hover:translate-x-0.5">
          <span className="h-2 w-2 rounded-full bg-primary/80 shadow-[0_0_16px_hsl(var(--primary)/0.45)]" />
        </div>
      </div>
    </motion.button>
  );
}
