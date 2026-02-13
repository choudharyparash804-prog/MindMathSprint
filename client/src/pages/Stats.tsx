import AppShell from "@/components/AppShell";
import Seo from "@/components/Seo";
import { useStats, useResetStats } from "@/hooks/use-stats";
import StatPill from "@/components/StatPill";
import GlowButton from "@/components/GlowButton";
import { AlertTriangle, BarChart3, CheckCircle2, Flame, RotateCcw, Trophy } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

export default function StatsPage() {
  const { data: stats, isLoading, error } = useStats();
  const reset = useResetStats();
  const { toast } = useToast();

  const attempted = stats?.totalAttempted ?? 0;
  const correct = stats?.totalCorrect ?? 0;
  const accuracy = attempted ? Math.round((correct / attempted) * 100) : 0;

  return (
    <>
      <Seo title="MathSprint — Stats" description="High score, best streak, accuracy, daily challenge status." />
      <AppShell
        headline={
          <span>
            Stats & <span className="text-primary">records</span>
          </span>
        }
        subhead="Your progress is stored via /api/stats and mirrored locally as fallback."
      >
        {isLoading ? (
          <div data-testid="stats-loading" className="glass-strong rounded-3xl p-8 text-muted-foreground">
            Loading stats…
          </div>
        ) : error ? (
          <div data-testid="stats-error" className="glass-strong rounded-3xl p-8">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-2xl border border-border/60 bg-background/10 soft-inset">
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <div className="text-base font-extrabold">Failed to load stats</div>
                <div className="text-sm text-muted-foreground">
                  Backend may be down. You can still play — local fallback will keep your recent progress.
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid gap-6">
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <StatPill
                testId="stats-highscore"
                label="High score"
                value={<span className="text-amber-300">{stats?.highScore ?? 0}</span>}
                accent="amber"
                icon={<Trophy className="h-4 w-4 text-amber-300" />}
              />
              <StatPill
                testId="stats-beststreak"
                label="Best streak"
                value={<span className="text-primary">{stats?.bestStreak ?? 0}</span>}
                accent="primary"
                icon={<Flame className="h-4 w-4 text-primary" />}
              />
              <StatPill
                testId="stats-attempted"
                label="Attempted"
                value={<span>{attempted}</span>}
                accent="accent"
                icon={<BarChart3 className="h-4 w-4 text-accent" />}
              />
              <StatPill
                testId="stats-accuracy"
                label="Accuracy"
                value={<span className="text-emerald-300">{attempted ? `${accuracy}%` : "—"}</span>}
                accent="emerald"
                icon={<CheckCircle2 className="h-4 w-4 text-emerald-300" />}
              />
            </section>

            <section className="glass-strong grain-overlay rounded-3xl p-5 sm:p-6">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div>
                  <div className="font-display text-lg tracking-wide">Daily Challenge</div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    Completion is tracked per day. Score stores the best daily result.
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 min-w-[260px]">
                  <div className="rounded-3xl border border-border/60 bg-background/10 p-4 soft-inset">
                    <div className="text-xs text-muted-foreground">Completed</div>
                    <div data-testid="stats-daily-completed" className="mt-1 text-lg font-extrabold">
                      {stats?.dailyChallengeCompleted ? "Yes" : "No"}
                    </div>
                  </div>
                  <div className="rounded-3xl border border-border/60 bg-background/10 p-4 soft-inset">
                    <div className="text-xs text-muted-foreground">Best daily</div>
                    <div data-testid="stats-daily-score" className="mt-1 text-lg font-extrabold text-accent">
                      {stats?.dailyChallengeScore ?? 0}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-3xl border border-border/60 bg-background/10 p-4 soft-inset">
                <div className="text-xs text-muted-foreground">Last daily date</div>
                <div data-testid="stats-daily-date" className="mt-1 text-sm font-semibold">
                  {stats?.dailyChallengeDate ?? "—"}
                </div>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
                <div className="text-xs text-muted-foreground">
                  Reset wipes all records and totals.
                </div>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <GlowButton
                      data-testid="stats-reset"
                      variant="danger"
                      disabled={reset.isPending}
                      onClick={() => {}}
                    >
                      <RotateCcw className="h-4 w-4" />
                      {reset.isPending ? "Resetting…" : "Reset Stats"}
                    </GlowButton>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="bg-popover text-popover-foreground border border-popover-border">
                    <AlertDialogHeader>
                      <AlertDialogTitle className="font-display">
                        Reset all stats?
                      </AlertDialogTitle>
                      <AlertDialogDescription className="text-muted-foreground">
                        This will clear high score, streak records, totals, and daily challenge progress.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel data-testid="reset-cancel">Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        data-testid="reset-confirm"
                        onClick={() => {
                          reset.mutate(undefined, {
                            onSuccess: () => {
                              toast({
                                title: "Stats reset",
                                description: "All records cleared.",
                              });
                            },
                            onError: (e) => {
                              toast({
                                title: "Reset failed",
                                description: e instanceof Error ? e.message : "Unknown error",
                                variant: "destructive",
                              });
                            },
                          });
                        }}
                      >
                        Reset
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </section>
          </div>
        )}
      </AppShell>
    </>
  );
}
