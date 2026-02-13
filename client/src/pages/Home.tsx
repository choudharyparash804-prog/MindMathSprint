import AppShell from "@/components/AppShell";
import Seo from "@/components/Seo";
import ModeCard from "@/components/ModeCard";
import { useLocation } from "wouter";
import { Calendar, Rocket, Swords, Target, Trophy } from "lucide-react";
import { useStats } from "@/hooks/use-stats";
import StatPill from "@/components/StatPill";
import { motion } from "framer-motion";

export default function Home() {
  const [, navigate] = useLocation();
  const { data: stats, isLoading, error } = useStats();

  return (
    <>
      <Seo
        title="MathSprint — Professional Mental Math Prep"
        description="The gold standard for competitive exam mental math. Practice, Daily Challenge, and Speed Tests."
      />

      <AppShell
        headline={
          <span>
            Precision is <span className="text-primary font-bold">everything</span>.
          </span>
        }
        subhead={
          <span>
            The fastest way to master mental arithmetic for SSC, Banking, and Railways. Choose your focus area and build speed.
          </span>
        }
        rightSlot={
          <div className="hidden lg:flex items-center gap-2 rounded-2xl border border-border/60 bg-background/15 px-4 py-2">
            <Trophy className="h-4 w-4 text-amber-300" />
            <span className="text-sm text-muted-foreground">High Score</span>
            <span data-testid="home-highscore" className="text-sm font-extrabold text-foreground">
              {stats?.highScore ?? 0}
            </span>
          </div>
        }
      >
        <div className="grid gap-6 lg:gap-8">
          <section className="grid gap-3">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <StatPill
                testId="home-pill-highscore"
                label="High score"
                value={
                  <span className="text-amber-300">{stats?.highScore ?? 0}</span>
                }
                accent="amber"
                icon={<Trophy className="h-4 w-4 text-amber-300" />}
              />
              <StatPill
                testId="home-pill-beststreak"
                label="Best streak"
                value={
                  <span className="text-primary">{stats?.bestStreak ?? 0}</span>
                }
                accent="primary"
                icon={<Rocket className="h-4 w-4 text-primary" />}
              />
              <StatPill
                testId="home-pill-attempted"
                label="Attempted"
                value={<span>{stats?.totalAttempted ?? 0}</span>}
                accent="accent"
                icon={<Swords className="h-4 w-4 text-accent" />}
              />
              <StatPill
                testId="home-pill-accuracy"
                label="Accuracy"
                value={
                  <span className="text-emerald-300">
                    {stats?.totalAttempted
                      ? `${Math.round((stats.totalCorrect / Math.max(1, stats.totalAttempted)) * 100)}%`
                      : "—"}
                  </span>
                }
                accent="emerald"
                icon={<Target className="h-4 w-4 text-emerald-300" />}
              />
            </div>

            {isLoading ? (
              <div data-testid="home-stats-loading" className="glass rounded-3xl p-6 text-muted-foreground">
                Loading your arena stats…
              </div>
            ) : error ? (
              <div data-testid="home-stats-error" className="glass rounded-3xl p-6">
                <div className="text-sm font-semibold text-foreground">
                  Couldn’t load stats.
                </div>
                <div className="mt-1 text-sm text-muted-foreground">
                  You can still play — progress will fallback to local storage.
                </div>
              </div>
            ) : null}
          </section>

          <section>
            <div className="flex items-end justify-between gap-4">
              <div>
                <div className="font-display text-xl sm:text-2xl tracking-wide">
                  Game Modes
                </div>
                <div className="mt-1 text-sm sm:text-base text-muted-foreground">
                  Each mode has its own rhythm. Choose your weapon.
                </div>
              </div>
              <motion.div
                className="hidden md:block rounded-2xl border border-border/60 bg-background/15 px-3 py-2 text-xs text-muted-foreground"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              >
                Tip: Use <span className="text-foreground font-semibold">Speed Test</span> to farm score fast.
              </motion.div>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <ModeCard
                title="Practice"
                description="Endless questions with per-question timer. Build fundamentals and streaks."
                icon={<Rocket className="h-5 w-5 text-primary" />}
                badge="Endless"
                testId="mode-practice"
                onClick={() => navigate("/play/practice")}
                tone="primary"
              />
              <ModeCard
                title="Daily Challenge"
                description="One run per day. Beat your daily score and keep the chain alive."
                icon={<Calendar className="h-5 w-5 text-accent" />}
                badge={stats?.dailyChallengeCompleted ? "Completed" : "New"}
                testId="mode-daily"
                onClick={() => navigate("/play/daily")}
                tone="accent"
              />
              <ModeCard
                title="Speed Test"
                description="60 seconds. No mercy. Answer as many as you can."
                icon={<Swords className="h-5 w-5 text-emerald-300" />}
                badge="60s"
                testId="mode-speed"
                onClick={() => navigate("/play/speed")}
                tone="emerald"
              />
              <ModeCard
                title="Topic Practice"
                description="Pick a lane (BODMAS, Percentages, Squares…) and sharpen."
                icon={<Target className="h-5 w-5 text-amber-300" />}
                badge="Choose"
                testId="mode-topic"
                onClick={() => navigate("/play/topic")}
                tone="amber"
              />
            </div>
          </section>
        </div>
      </AppShell>
    </>
  );
}
