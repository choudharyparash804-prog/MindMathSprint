import AppShell from "@/components/AppShell";
import Seo from "@/components/Seo";
import { BookOpen, Percent, Sigma, Square, Boxes, Divide, Plus, Minus, X, FunctionSquare, Slash, Sparkles } from "lucide-react";
import { useLocation } from "wouter";
import GlowButton from "@/components/GlowButton";

const topics = [
  {
    key: "addition",
    title: "Addition",
    icon: Plus,
    hint: "Break numbers into tens, use complements.",
  },
  {
    key: "subtraction",
    title: "Subtraction",
    icon: Minus,
    hint: "Subtract in parts, use rounding then adjust.",
  },
  {
    key: "multiplication",
    title: "Multiplication",
    icon: X,
    hint: "Use distributive: a×(b+c) = a×b + a×c.",
  },
  {
    key: "division",
    title: "Division",
    icon: Divide,
    hint: "Find factors, reduce early, keep it clean.",
  },
  {
    key: "percentage",
    title: "Percentage",
    icon: Percent,
    hint: "10%, 5%, 1% then combine quickly.",
  },
  {
    key: "square",
    title: "Square",
    icon: Square,
    hint: "(n±a)² = n² ± 2na + a².",
  },
  {
    key: "cube",
    title: "Cube",
    icon: Boxes,
    hint: "Know cubes 1–20. Patterns help.",
  },
  {
    key: "average",
    title: "Average",
    icon: Sigma,
    hint: "Sum fast using pairing. Then divide.",
  },
  {
    key: "ratio",
    title: "Ratio",
    icon: Slash,
    hint: "Find gcd, reduce. Keep order.",
  },
  {
    key: "simplification",
    title: "Simplification",
    icon: FunctionSquare,
    hint: "Cancel factors before multiplying.",
  },
  {
    key: "bodmas",
    title: "BODMAS",
    icon: Sparkles,
    hint: "Multiply/divide before add/subtract.",
  },
] as const;

export default function LearnPage() {
  const [, navigate] = useLocation();

  return (
    <>
      <Seo title="MathSprint — Topics" description="Quick mental math tips by topic. Jump into topic practice instantly." />
      <AppShell
        headline={
          <span>
            Topic <span className="text-primary">playbook</span>
          </span>
        }
        subhead="Short tips. Big speed. Tap a topic to jump into Topic Practice."
        rightSlot={
          <div className="hidden lg:flex items-center gap-2 rounded-2xl border border-border/60 bg-background/15 px-4 py-2 text-sm">
            <BookOpen className="h-4 w-4 text-primary" />
            <span className="text-muted-foreground">Micro-guides</span>
          </div>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((t) => {
            const Icon = t.icon;
            return (
              <div key={t.key} className="glass-strong grain-overlay rounded-3xl p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="grid h-12 w-12 place-items-center rounded-2xl border border-border/60 bg-background/10 soft-inset">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <GlowButton
                    data-testid={`learn-play-${t.key}`}
                    size="sm"
                    onClick={() => navigate(`/play/topic?difficulty=beginner&topic=${t.key}`)}
                  >
                    Practice
                  </GlowButton>
                </div>

                <div className="mt-4">
                  <div className="font-display text-lg tracking-wide">{t.title}</div>
                  <div className="mt-1 text-sm text-muted-foreground">{t.hint}</div>
                </div>

                <div className="mt-5 rounded-2xl border border-border/60 bg-background/10 px-3 py-2 text-xs text-muted-foreground">
                  Pro tip: Stay relaxed; speed comes from fewer steps, not rushing.
                </div>
              </div>
            );
          })}
        </div>
      </AppShell>
    </>
  );
}
