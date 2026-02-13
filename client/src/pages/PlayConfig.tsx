import AppShell from "@/components/AppShell";
import Seo from "@/components/Seo";
import GlowButton from "@/components/GlowButton";
import { useMemo, useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Check, ChevronLeft, Dices, ShieldAlert } from "lucide-react";
import type { Difficulty, Mode, Topic } from "@shared/schema";
import { cn } from "@/lib/utils";

const difficulties: { key: Difficulty; label: string; desc: string }[] = [
  { key: "beginner", label: "Beginner", desc: "Bigger timers. Cleaner numbers." },
  { key: "intermediate", label: "Intermediate", desc: "Tighter windows. Mixed curveballs." },
  { key: "advanced", label: "Advanced", desc: "Short fuse. High reward." },
];

const topics: { key: Topic; label: string }[] = [
  { key: "addition", label: "Addition" },
  { key: "subtraction", label: "Subtraction" },
  { key: "multiplication", label: "Multiplication" },
  { key: "division", label: "Division" },
  { key: "percentage", label: "Percentage" },
  { key: "square", label: "Square" },
  { key: "cube", label: "Cube" },
  { key: "average", label: "Average" },
  { key: "ratio", label: "Ratio" },
  { key: "simplification", label: "Simplification" },
  { key: "bodmas", label: "BODMAS" },
];

export default function PlayConfig({ mode }: { mode: Mode }) {
  const [, navigate] = useLocation();
  const [difficulty, setDifficulty] = useState<Difficulty>("beginner");
  const [topic, setTopic] = useState<Topic>("addition");

  const title = useMemo(() => {
    if (mode === "daily_challenge") return "Daily Challenge";
    if (mode === "speed_test") return "Speed Test";
    if (mode === "topic_practice") return "Topic Practice";
    return "Practice";
  }, [mode]);

  const canPickTopic = mode === "topic_practice";

  return (
    <>
      <Seo title={`MathSprint — ${title} Setup`} description="Select difficulty, topic (if available), and start the run." />
      <AppShell
        headline={
          <span>
            Configure: <span className="text-primary">{title}</span>
          </span>
        }
        subhead="Dial the difficulty. Then hit Start — the arena begins immediately."
      >
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
          <section className="glass-strong grain-overlay rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                data-testid="config-back"
                onClick={() => navigate("/")}
                className="inline-flex items-center gap-2 rounded-2xl border border-border/60 bg-background/10 px-3 py-2 text-sm font-semibold text-foreground/90 hover:bg-background/15 hover:border-border transition-all duration-300 focus-visible:focus-premium"
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </button>

              <div className="hidden sm:flex items-center gap-2 rounded-2xl border border-border/60 bg-background/10 px-3 py-2 text-xs text-muted-foreground">
                <Dices className="h-4 w-4 text-primary" />
                Questions are generated client-side
              </div>
            </div>

            <div className="mt-6">
              <div className="font-display text-lg tracking-wide">Difficulty</div>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
                {difficulties.map((d) => {
                  const active = difficulty === d.key;
                  return (
                    <button
                      key={d.key}
                      type="button"
                      data-testid={`difficulty-${d.key}`}
                      onClick={() => setDifficulty(d.key)}
                      className={cn(
                        "relative overflow-hidden rounded-3xl border px-4 py-4 text-left transition-all duration-300 ease-out",
                        "bg-background/10 hover:bg-background/14 hover:-translate-y-0.5",
                        "focus-visible:focus-premium",
                        active ? "border-primary/45 neon-ring" : "border-border/60 hover:border-border",
                      )}
                    >
                      <div className="pointer-events-none absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-300">
                        <div className="absolute -right-10 -top-12 h-36 w-36 rounded-full bg-primary/16 blur-3xl" />
                        <div className="absolute -left-10 -bottom-12 h-36 w-36 rounded-full bg-accent/12 blur-3xl" />
                      </div>
                      <div className="relative flex items-start justify-between gap-3">
                        <div>
                          <div className="text-base font-extrabold">{d.label}</div>
                          <div className="mt-1 text-xs text-muted-foreground">{d.desc}</div>
                        </div>
                        <div
                          className={cn(
                            "grid h-8 w-8 place-items-center rounded-2xl border bg-background/10",
                            active ? "border-primary/45" : "border-border/60",
                          )}
                        >
                          {active ? <Check className="h-4 w-4 text-primary" /> : null}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6">
              <div className="flex items-center justify-between gap-3">
                <div className="font-display text-lg tracking-wide">Topic</div>
                {!canPickTopic ? (
                  <div className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                    <ShieldAlert className="h-4 w-4 text-muted-foreground" />
                    Randomized in this mode
                  </div>
                ) : null}
              </div>

              <div className={cn("mt-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2", !canPickTopic && "opacity-60")}>
                {topics.map((t) => {
                  const active = topic === t.key;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      data-testid={`topic-${t.key}`}
                      onClick={() => canPickTopic && setTopic(t.key)}
                      disabled={!canPickTopic}
                      className={cn(
                        "relative overflow-hidden rounded-2xl border px-3 py-3 text-left transition-all duration-300",
                        "bg-background/10 border-border/60 hover:border-border hover:bg-background/14",
                        "focus-visible:focus-premium disabled:cursor-not-allowed",
                        active ? "border-accent/45 shadow-[0_0_0_1px_hsl(var(--accent)/0.2),0_16px_60px_hsl(var(--accent)/0.12)]" : "",
                      )}
                    >
                      <div className="text-sm font-semibold">{t.label}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-7 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
              <div className="text-sm text-muted-foreground">
                {mode === "speed_test"
                  ? "Speed Test: 60 seconds total. No per-question timer."
                  : "Per-question timer scales with difficulty."}
              </div>
              <GlowButton
                data-testid="config-start"
                onClick={() => {
                  const params = new URLSearchParams();
                  params.set("difficulty", difficulty);
                  if (canPickTopic) params.set("topic", topic);
                  navigate(`/play/run/${mode}?${params.toString()}`);
                }}
                className="sm:min-w-[220px]"
              >
                Start Run
              </GlowButton>
            </div>
          </section>

          <aside className="glass rounded-3xl p-5 sm:p-6">
            <div className="font-display text-lg tracking-wide">What to expect</div>
            <div className="mt-2 text-sm text-muted-foreground">
              Answer by tapping A–D. Correct answers boost streak and score. Wrong answers break streak.
            </div>

            <div className="mt-5 grid gap-3">
              <motion.div
                className="rounded-3xl border border-border/60 bg-background/10 p-4 soft-inset"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
              >
                <div className="text-sm font-extrabold">Scoring</div>
                <div className="mt-1 text-sm text-muted-foreground">
                  +10 per correct, streak bonus after 3, extra pace points in Speed Test.
                </div>
              </motion.div>

              <motion.div
                className="rounded-3xl border border-border/60 bg-background/10 p-4 soft-inset"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: "easeOut", delay: 0.08 }}
              >
                <div className="text-sm font-extrabold">Daily Challenge</div>
                <div className="mt-1 text-sm text-muted-foreground">
                  One shot per day. Your completion and score are saved to stats.
                </div>
              </motion.div>
            </div>
          </aside>
        </div>
      </AppShell>
    </>
  );
}
