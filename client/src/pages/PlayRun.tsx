import AppShell from "@/components/AppShell";
import Seo from "@/components/Seo";
import CountdownRing from "@/components/CountdownRing";
import GlowButton from "@/components/GlowButton";
import StatPill from "@/components/StatPill";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useSearch } from "wouter";
import { motion } from "framer-motion";
import { CheckCircle2, ChevronLeft, Clock, Flame, Skull, Target, Trophy, XCircle } from "lucide-react";
import type { Difficulty, Mode, OptionKey, Topic } from "@shared/schema";
import { computeSessionSummary, generateQuestion } from "@/lib/mathEngine";
import { cn } from "@/lib/utils";
import { useSound } from "@/hooks/use-sound";
import { useStats, useUpsertStats } from "@/hooks/use-stats";
import { loadLocalStats, mergeStats, saveLocalStats } from "@/lib/storage";

type OptionState = "idle" | "selected" | "correct" | "wrong" | "reveal";

function parseDifficulty(v: string | null): Difficulty {
  if (v === "beginner" || v === "intermediate" || v === "advanced") return v;
  return "beginner";
}
function parseTopic(v: string | null): Topic | undefined {
  const ok: Topic[] = [
    "addition",
    "subtraction",
    "multiplication",
    "division",
    "percentage",
    "square",
    "cube",
    "average",
    "ratio",
    "simplification",
    "bodmas",
  ];
  if (v && (ok as string[]).includes(v)) return v as Topic;
  return undefined;
}

function todayKey() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default function PlayRun({ mode }: { mode: Mode }) {
  const [, navigate] = useLocation();
  const search = useSearch();
  const params = useMemo(() => new URLSearchParams(search), [search]);

  const difficulty = useMemo(() => parseDifficulty(params.get("difficulty")), [params]);
  const topic = useMemo(() => parseTopic(params.get("topic")), [params]);

  const { playCorrect, playWrong } = useSound();
  const { data: statsFromApi } = useStats();
  const upsert = useUpsertStats();

  const [startedAt] = useState(() => Date.now());
  const [questionIndex, setQuestionIndex] = useState(0);
  const [attempted, setAttempted] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [score, setScore] = useState(0);

  const [question, setQuestion] = useState(() =>
    generateQuestion({ difficulty, mode, topic }),
  );

  const [selectedKey, setSelectedKey] = useState<OptionKey | null>(null);
  const [optionState, setOptionState] = useState<OptionState>("idle");

  // Timers
  const perQuestionLimit = question.timeLimitSeconds;
  const speedTotalSeconds = 60;
  const [questionRemainingMs, setQuestionRemainingMs] = useState(perQuestionLimit * 1000);
  const [speedRemainingMs, setSpeedRemainingMs] = useState(speedTotalSeconds * 1000);

  const revealTimeout = useRef<number | null>(null);

  const isSpeed = mode === "speed_test";
  const isDaily = mode === "daily_challenge";

  const totalQuestionsTarget = useMemo(() => {
    if (mode === "daily_challenge") return 12;
    if (mode === "speed_test") return 9999;
    return 20;
  }, [mode]);

  const done = useMemo(() => {
    if (isSpeed) return speedRemainingMs <= 0;
    return questionIndex >= totalQuestionsTarget;
  }, [isSpeed, speedRemainingMs, questionIndex, totalQuestionsTarget]);

  // Initialize timers per question
  useEffect(() => {
    if (isSpeed) return;
    setQuestionRemainingMs(perQuestionLimit * 1000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question.id]);

  // Per-question tick
  useEffect(() => {
    if (done) return;
    if (isSpeed) return;

    const t = window.setInterval(() => {
      setQuestionRemainingMs((ms) => ms - 120);
    }, 120);

    return () => window.clearInterval(t);
  }, [done, isSpeed]);

  // Speed test tick
  useEffect(() => {
    if (done) return;
    if (!isSpeed) return;

    const t = window.setInterval(() => {
      setSpeedRemainingMs((ms) => ms - 120);
    }, 120);

    return () => window.clearInterval(t);
  }, [done, isSpeed]);

  // Handle timeouts
  useEffect(() => {
    if (done) return;
    if (isSpeed) return;
    if (optionState !== "idle") return;

    if (questionRemainingMs <= 0) {
      // timeout counts as attempted + wrong
      handleAnswer(null, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionRemainingMs, done, isSpeed, optionState]);

  useEffect(() => {
    if (!isSpeed) return;
    if (speedRemainingMs <= 0 && !done) {
      // triggers done state via memo; effect doesn't need action
    }
  }, [isSpeed, speedRemainingMs, done]);

  useEffect(() => {
    return () => {
      if (revealTimeout.current) window.clearTimeout(revealTimeout.current);
    };
  }, []);

  function scoreForCorrect(nextStreak: number) {
    const base = 10;
    const streakBonus = Math.max(0, nextStreak - 3) * 2;
    const diffBonus = difficulty === "advanced" ? 3 : difficulty === "intermediate" ? 1 : 0;
    return base + streakBonus + diffBonus;
  }

  function nextQuestion() {
    setSelectedKey(null);
    setOptionState("idle");
    setQuestionIndex((i) => i + 1);
    setQuestion(generateQuestion({ difficulty, mode, topic }));
  }

  function handleAnswer(key: OptionKey | null, isTimeout = false) {
    if (optionState !== "idle") return;

    const correctKey = question.correctKey;
    const isCorrect = key !== null && key === correctKey;
    setSelectedKey(key);

    setAttempted((a) => a + 1);

    if (isCorrect) {
      playCorrect();
      setOptionState("correct");
      setCorrect((c) => c + 1);
      setStreak((s) => {
        const ns = s + 1;
        setBestStreak((b) => Math.max(b, ns));
        setScore((sc) => sc + scoreForCorrect(ns));
        return ns;
      });
    } else {
      if (!isTimeout) playWrong();
      setOptionState("wrong");
      setStreak(0);
    }

    // reveal then transition
    revealTimeout.current = window.setTimeout(() => {
      setOptionState("reveal");
      revealTimeout.current = window.setTimeout(() => {
        nextQuestion();
      }, 420);
    }, isCorrect ? 540 : 760);
  }

  const accuracy = attempted === 0 ? 0 : Math.round((correct / attempted) * 100);

  const questionProgress = isSpeed ? 0 : questionRemainingMs / (perQuestionLimit * 1000);
  const speedProgress = speedRemainingMs / (speedTotalSeconds * 1000);

  const currentStats = statsFromApi ?? loadLocalStats();

  useEffect(() => {
    // When API stats arrive, keep local in sync
    if (statsFromApi) saveLocalStats(statsFromApi);
  }, [statsFromApi]);

  useEffect(() => {
    if (!done) return;

    const durationSeconds = Math.round((Date.now() - startedAt) / 1000);
    const summary = computeSessionSummary({
      mode,
      difficulty,
      topic: mode === "topic_practice" ? topic : undefined,
      totalQuestions: totalQuestionsTarget,
      attempted,
      correct,
      bestStreak,
      durationSeconds: isSpeed ? speedTotalSeconds : durationSeconds,
    });

    const prev = currentStats;
    const highScore = Math.max(prev?.highScore ?? 0, summary.score);
    const bestEverStreak = Math.max(prev?.bestStreak ?? 0, summary.bestStreak);
    const totalAttempted = (prev?.totalAttempted ?? 0) + summary.attempted;
    const totalCorrect = (prev?.totalCorrect ?? 0) + summary.correct;

    const updates: any = {
      highScore,
      bestStreak: bestEverStreak,
      totalAttempted,
      totalCorrect,
    };

    if (isDaily) {
      updates.dailyChallengeDate = todayKey();
      updates.dailyChallengeCompleted = true;
      updates.dailyChallengeScore = Math.max(prev?.dailyChallengeScore ?? 0, summary.score);
    }

    // optimistic local save
    if (prev) {
      const merged = mergeStats(prev, updates);
      saveLocalStats(merged);
    }

    upsert.mutate(updates);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  if (done) {
    return (
      <PlaySummary
        mode={mode}
        difficulty={difficulty}
        topic={topic}
        attempted={attempted}
        correct={correct}
        score={score}
        bestStreak={bestStreak}
        startedAt={startedAt}
      />
    );
  }

  return (
    <>
      <Seo title="MathSprint — Run" description="Answer fast, keep your streak alive, and push your high score." />
      <AppShell
        headline={
          <span>
            {mode === "speed_test" ? (
              <>
                Speed Test: <span className="text-emerald-300">60s</span>
              </>
            ) : mode === "daily_challenge" ? (
              <>
                Daily Challenge: <span className="text-accent">One shot</span>
              </>
            ) : mode === "topic_practice" ? (
              <>
                Topic: <span className="text-amber-300">{topic ?? "—"}</span>
              </>
            ) : (
              <>
                Practice: <span className="text-primary">{difficulty}</span>
              </>
            )}
          </span>
        }
        subhead="Tap the option. Watch the glow. Next question slides in like a blade."
      >
        <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-start">
          <section className="glass-strong grain-overlay rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                data-testid="run-back"
                onClick={() => navigate("/")}
                className="inline-flex items-center gap-2 rounded-2xl border border-border/60 bg-background/10 px-3 py-2 text-sm font-semibold text-foreground/90 hover:bg-background/15 hover:border-border transition-all duration-300 focus-visible:focus-premium"
              >
                <ChevronLeft className="h-4 w-4" />
                Exit
              </button>

              <div className="flex items-center gap-2">
                {isSpeed ? (
                  <CountdownRing
                    testId="timer-speed"
                    progress={speedProgress}
                    label={`${Math.max(0, Math.ceil(speedRemainingMs / 1000))}s`}
                    tone={speedRemainingMs <= 8000 ? "danger" : "primary"}
                  />
                ) : (
                  <CountdownRing
                    testId="timer-question"
                    progress={questionProgress}
                    label={`${Math.max(0, Math.ceil(questionRemainingMs / 1000))}s`}
                    tone={questionRemainingMs <= 3500 ? "danger" : "primary"}
                  />
                )}
              </div>
            </div>

            <div className="mt-5 grid gap-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <StatPill
                  testId="run-score"
                  label="Score"
                  value={<span className="text-amber-300">{score}</span>}
                  accent="amber"
                  icon={<Trophy className="h-4 w-4 text-amber-300" />}
                />
                <StatPill
                  testId="run-streak"
                  label="Streak"
                  value={<span className="text-primary">{streak}</span>}
                  accent="primary"
                  icon={<Flame className="h-4 w-4 text-primary" />}
                />
                <StatPill
                  testId="run-accuracy"
                  label="Accuracy"
                  value={<span className="text-emerald-300">{accuracy}%</span>}
                  accent="emerald"
                  icon={<Target className="h-4 w-4 text-emerald-300" />}
                />
                <StatPill
                  testId="run-progress"
                  label={isSpeed ? "Answered" : "Progress"}
                  value={
                    <span>
                      {attempted}
                      <span className="text-muted-foreground">
                        {isSpeed ? "" : ` / ${totalQuestionsTarget}`}
                      </span>
                    </span>
                  }
                  accent="accent"
                  icon={<Clock className="h-4 w-4 text-accent" />}
                />
              </div>

              <motion.div
                key={question.id}
                initial={{ opacity: 0, y: 16, scale: 0.99, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="relative overflow-hidden rounded-3xl border border-border/60 bg-background/10 p-5 sm:p-6 soft-inset"
              >
                <div className="pointer-events-none absolute inset-0 opacity-60">
                  <div className="absolute right-[-60px] top-[-80px] h-64 w-64 rounded-full bg-primary/14 blur-3xl" />
                  <div className="absolute left-[-70px] bottom-[-90px] h-64 w-64 rounded-full bg-accent/10 blur-3xl" />
                </div>

                <div className="relative">
                  <div className="text-xs text-muted-foreground">
                    {question.topic.toUpperCase()} • {difficulty.toUpperCase()}
                  </div>
                  <div data-testid="question-prompt" className="mt-2 font-display text-2xl sm:text-3xl tracking-wide">
                    {question.prompt}
                  </div>
                  {question.explanation ? (
                    <div className="mt-2 text-sm text-muted-foreground">
                      Hint: {question.explanation}
                    </div>
                  ) : null}
                </div>
              </motion.div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {question.options.map((opt) => {
                  const isSelected = selectedKey === opt.key;
                  const isCorrect = opt.key === question.correctKey;
                  const showCorrect = optionState === "reveal" || optionState === "wrong" || optionState === "correct";
                  const stateClass =
                    optionState === "idle"
                      ? "border-border/60 hover:border-border hover:bg-background/14"
                      : optionState === "correct"
                        ? isCorrect
                          ? "border-emerald-400/50 bg-emerald-400/10 shadow-[0_0_0_1px_rgba(52,211,153,.22),0_22px_90px_rgba(52,211,153,.14)]"
                          : "border-border/40 opacity-70"
                        : optionState === "wrong"
                          ? isSelected
                            ? "border-destructive/50 bg-destructive/10 shadow-[0_0_0_1px_rgba(239,68,68,.24),0_22px_90px_rgba(239,68,68,.14)]"
                            : showCorrect && isCorrect
                              ? "border-emerald-400/50 bg-emerald-400/10"
                              : "border-border/40 opacity-70"
                          : showCorrect && isCorrect
                            ? "border-emerald-400/50 bg-emerald-400/10"
                            : "border-border/40 opacity-70";

                  return (
                    <motion.button
                      key={opt.key}
                      type="button"
                      data-testid={`option-${opt.key}`}
                      onClick={() => handleAnswer(opt.key)}
                      disabled={optionState !== "idle"}
                      whileTap={optionState === "idle" ? { scale: 0.985 } : undefined}
                      className={cn(
                        "group relative overflow-hidden rounded-3xl border p-4 sm:p-5 text-left transition-all duration-300 ease-out",
                        "bg-background/10 focus-visible:focus-premium disabled:cursor-not-allowed",
                        stateClass,
                      )}
                      animate={
                        optionState === "wrong" && isSelected
                          ? { x: [0, -6, 6, -4, 4, 0] }
                          : optionState === "correct" && isCorrect
                            ? { scale: [1, 1.02, 1] }
                            : undefined
                      }
                      transition={{ duration: 0.38, ease: "easeOut" }}
                    >
                      <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="absolute -right-14 -top-16 h-48 w-48 rounded-full bg-white/7 blur-3xl" />
                      </div>

                      <div className="relative flex items-start gap-3">
                        <div
                          className={cn(
                            "grid h-10 w-10 place-items-center rounded-2xl border bg-background/10 soft-inset transition-colors duration-300",
                            optionState === "idle"
                              ? "border-border/60"
                              : isCorrect && showCorrect
                                ? "border-emerald-400/45"
                                : isSelected && optionState === "wrong"
                                  ? "border-destructive/45"
                                  : "border-border/40",
                          )}
                        >
                          <span className="text-sm font-extrabold">{opt.key}</span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div
                            data-testid={`option-value-${opt.key}`}
                            className="text-lg font-extrabold tracking-tight"
                          >
                            {question.kind === "ratio"
                              ? `${Math.floor(opt.value / 1000)}:${Math.abs(opt.value % 1000)}`
                              : opt.value}
                          </div>

                          <div className="mt-1 text-xs text-muted-foreground">
                            {optionState === "idle"
                              ? "Tap to lock"
                              : isCorrect && showCorrect
                                ? "Correct"
                                : isSelected && optionState === "wrong"
                                  ? "Wrong"
                                  : "—"}
                          </div>
                        </div>

                        {showCorrect && isCorrect ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-300" />
                        ) : showCorrect && isSelected && optionState === "wrong" ? (
                          <XCircle className="h-5 w-5 text-destructive" />
                        ) : null}
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              <div className="mt-2 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
                <div className="text-xs text-muted-foreground">
                  {isSpeed
                    ? "Speed Test ends at 0s. Answer count matters."
                    : "If time runs out, it counts as wrong."}
                </div>
                <GlowButton
                  data-testid="run-skip"
                  variant="secondary"
                  onClick={() => handleAnswer(null, true)}
                  disabled={optionState !== "idle"}
                >
                  <Skull className="h-4 w-4" />
                  Timeout / Skip
                </GlowButton>
              </div>
            </div>
          </section>

          <aside className="glass rounded-3xl p-5 sm:p-6">
            <div className="font-display text-lg tracking-wide">Run Intel</div>
            <div className="mt-2 text-sm text-muted-foreground">
              Keep calm. Read once. Tap once. The UI will show correct answer briefly.
            </div>

            <div className="mt-5 grid gap-3">
              <div className="rounded-3xl border border-border/60 bg-background/10 p-4 soft-inset">
                <div className="text-xs text-muted-foreground">Mode</div>
                <div data-testid="run-mode" className="mt-1 text-base font-extrabold">
                  {mode.replaceAll("_", " ")}
                </div>
              </div>
              <div className="rounded-3xl border border-border/60 bg-background/10 p-4 soft-inset">
                <div className="text-xs text-muted-foreground">Difficulty</div>
                <div data-testid="run-difficulty" className="mt-1 text-base font-extrabold">
                  {difficulty}
                </div>
              </div>
              <div className="rounded-3xl border border-border/60 bg-background/10 p-4 soft-inset">
                <div className="text-xs text-muted-foreground">High score</div>
                <div data-testid="run-highscore" className="mt-1 text-base font-extrabold text-amber-300">
                  {currentStats?.highScore ?? 0}
                </div>
              </div>
            </div>

            <div className="mt-6 text-xs text-muted-foreground">
              Stats save automatically at the end of the run.
            </div>
          </aside>
        </div>
      </AppShell>
    </>
  );
}

function PlaySummary(props: {
  mode: Mode;
  difficulty: Difficulty;
  topic?: Topic;
  attempted: number;
  correct: number;
  score: number;
  bestStreak: number;
  startedAt: number;
}) {
  const [, navigate] = useLocation();
  const { data: stats } = useStats();

  const durationSeconds = Math.round((Date.now() - props.startedAt) / 1000);
  const accuracy = props.attempted === 0 ? 0 : Math.round((props.correct / props.attempted) * 100);

  return (
    <>
      <Seo title="MathSprint — Summary" description="Review performance, score, streak, and jump back in." />
      <AppShell
        headline={
          <span>
            Run complete. <span className="text-primary">Review</span> your damage.
          </span>
        }
        subhead="Your stats are being saved. Go again to sharpen the edge."
      >
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
          <section className="glass-strong grain-overlay rounded-3xl p-5 sm:p-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatPill
                testId="summary-score"
                label="Score"
                value={<span className="text-amber-300">{props.score}</span>}
                accent="amber"
                icon={<Trophy className="h-4 w-4 text-amber-300" />}
              />
              <StatPill
                testId="summary-correct"
                label="Correct"
                value={<span className="text-emerald-300">{props.correct}</span>}
                accent="emerald"
                icon={<CheckCircle2 className="h-4 w-4 text-emerald-300" />}
              />
              <StatPill
                testId="summary-wrong"
                label="Wrong"
                value={<span className="text-destructive">{Math.max(0, props.attempted - props.correct)}</span>}
                accent="accent"
                icon={<XCircle className="h-4 w-4 text-destructive" />}
              />
              <StatPill
                testId="summary-accuracy"
                label="Accuracy"
                value={<span className="text-primary">{accuracy}%</span>}
                accent="primary"
                icon={<Target className="h-4 w-4 text-primary" />}
              />
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-3xl border border-border/60 bg-background/10 p-4 soft-inset">
                <div className="text-xs text-muted-foreground">Best streak</div>
                <div data-testid="summary-beststreak" className="mt-1 text-lg font-extrabold text-primary">
                  {props.bestStreak}
                </div>
              </div>
              <div className="rounded-3xl border border-border/60 bg-background/10 p-4 soft-inset">
                <div className="text-xs text-muted-foreground">Duration</div>
                <div data-testid="summary-duration" className="mt-1 text-lg font-extrabold">
                  {props.mode === "speed_test" ? "60s" : `${durationSeconds}s`}
                </div>
              </div>
              <div className="rounded-3xl border border-border/60 bg-background/10 p-4 soft-inset">
                <div className="text-xs text-muted-foreground">Mode</div>
                <div data-testid="summary-mode" className="mt-1 text-lg font-extrabold">
                  {props.mode.replaceAll("_", " ")}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
              <GlowButton
                data-testid="summary-play-again"
                onClick={() => navigate("/")}
              >
                Play Again
              </GlowButton>
              <GlowButton
                data-testid="summary-view-stats"
                variant="secondary"
                onClick={() => navigate("/stats")}
              >
                View Stats
              </GlowButton>
            </div>
          </section>

          <aside className="glass rounded-3xl p-5 sm:p-6">
            <div className="font-display text-lg tracking-wide">Updated record</div>
            <div className="mt-2 text-sm text-muted-foreground">
              If the backend is unreachable, local progress still holds.
            </div>

            <div className="mt-5 grid gap-3">
              <div className="rounded-3xl border border-border/60 bg-background/10 p-4 soft-inset">
                <div className="text-xs text-muted-foreground">High score</div>
                <div data-testid="summary-highscore" className="mt-1 text-lg font-extrabold text-amber-300">
                  {stats?.highScore ?? 0}
                </div>
              </div>
              <div className="rounded-3xl border border-border/60 bg-background/10 p-4 soft-inset">
                <div className="text-xs text-muted-foreground">All-time best streak</div>
                <div data-testid="summary-alltime-streak" className="mt-1 text-lg font-extrabold text-primary">
                  {stats?.bestStreak ?? 0}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </AppShell>
    </>
  );
}
