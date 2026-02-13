import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export default function CountdownRing({
  progress,
  label,
  tone = "primary",
  testId,
}: {
  progress: number; // 0..1
  label: string;
  tone?: "primary" | "danger" | "accent";
  testId?: string;
}) {
  const size = 56;
  const stroke = 6;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = c * (1 - Math.max(0, Math.min(1, progress)));

  const toneClass =
    tone === "danger"
      ? "text-destructive"
      : tone === "accent"
        ? "text-accent"
        : "text-primary";

  return (
    <div
      data-testid={testId}
      className="relative grid place-items-center"
      style={{ width: size, height: size }}
      aria-label={label}
    >
      <svg width={size} height={size} className="absolute inset-0">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="hsl(var(--border) / 0.8)"
          strokeWidth={stroke}
          fill="transparent"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="currentColor"
          strokeWidth={stroke}
          fill="transparent"
          strokeLinecap="round"
          className={cn(toneClass)}
          style={{
            rotate: -90,
            transformOrigin: "50% 50%",
            strokeDasharray: c,
            strokeDashoffset: dash,
            filter: "drop-shadow(0 0 16px hsl(var(--primary) / 0.35))",
          }}
          animate={{ strokeDashoffset: dash }}
          transition={{ duration: 0.18, ease: "easeOut" }}
        />
      </svg>
      <div className="relative z-10 grid place-items-center rounded-2xl border border-border/60 bg-background/15 px-2 py-1 soft-inset">
        <div className="text-xs font-bold leading-none">{label}</div>
      </div>
    </div>
  );
}
