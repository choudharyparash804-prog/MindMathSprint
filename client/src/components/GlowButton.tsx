import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export default function GlowButton({
  className,
  variant = "primary",
  size = "md",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}) {
  const sizes =
    size === "sm"
      ? "px-4 py-2.5 text-sm rounded-2xl"
      : size === "lg"
        ? "px-6 py-3.5 text-base rounded-2xl"
        : "px-5 py-3 text-sm sm:text-base rounded-2xl";

  const variants = {
    primary:
      "text-primary-foreground bg-gradient-to-r from-primary/95 via-primary/80 to-accent/85 shadow-[0_18px_60px_hsl(var(--primary)/0.25)] border border-primary/30",
    secondary:
      "text-foreground bg-background/20 border border-border/70 shadow-[0_20px_70px_hsl(0_0%_0%/0.35)]",
    ghost:
      "text-foreground bg-transparent border border-border/40 hover:border-border/70",
    danger:
      "text-destructive-foreground bg-gradient-to-r from-destructive/90 via-destructive/75 to-accent/55 border border-destructive/35 shadow-[0_18px_60px_hsl(var(--destructive)/0.2)]",
  }[variant];

  return (
    <button
      {...props}
      className={cn(
        "group relative inline-flex items-center justify-center gap-2 font-semibold tracking-tight",
        "transition-all duration-300 ease-out",
        "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:active:translate-y-0",
        "hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99]",
        "focus-visible:focus-premium",
        "overflow-hidden",
        sizes,
        variants,
        className,
      )}
    >
      <span className="relative z-10">{props.children}</span>
      <span className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <span className="absolute -left-10 top-1/2 h-28 w-28 -translate-y-1/2 rounded-full bg-white/10 blur-2xl" />
        <span className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
      </span>
    </button>
  );
}
