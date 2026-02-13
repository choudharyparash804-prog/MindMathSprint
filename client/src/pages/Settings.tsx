import AppShell from "@/components/AppShell";
import Seo from "@/components/Seo";
import { useSound } from "@/hooks/use-sound";
import GlowButton from "@/components/GlowButton";
import { useTheme } from "next-themes";
import { Moon, Sun, Volume2, VolumeX, Wand2 } from "lucide-react";

export default function SettingsPage() {
  const { muted, toggleMuted } = useSound();
  const { theme, setTheme } = useTheme();
  const isLight = theme === "light";

  return (
    <>
      <Seo title="MathSprint — Settings" description="Theme toggle, sound toggle, and UI preferences." />
      <AppShell
        headline={
          <span>
            Settings with <span className="text-primary">control</span>
          </span>
        }
        subhead="Tune the vibe: dark/light, sound, and focus."
      >
        <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
          <section className="glass-strong grain-overlay rounded-3xl p-5 sm:p-6">
            <div className="font-display text-lg tracking-wide">Appearance</div>
            <div className="mt-2 text-sm text-muted-foreground">
              Dark mode is the default arena. Switch if you prefer a brighter read.
            </div>

            <div className="mt-5 flex flex-col sm:flex-row gap-3">
              <GlowButton
                data-testid="settings-theme-toggle"
                variant={isLight ? "secondary" : "primary"}
                onClick={() => setTheme(isLight ? "dark" : "light")}
              >
                {isLight ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                {isLight ? "Switch to Dark" : "Switch to Light"}
              </GlowButton>

              <GlowButton
                data-testid="settings-recommend"
                variant="secondary"
                onClick={() => setTheme("dark")}
              >
                <Wand2 className="h-4 w-4" />
                Recommend: Dark
              </GlowButton>
            </div>
          </section>

          <section className="glass-strong grain-overlay rounded-3xl p-5 sm:p-6">
            <div className="font-display text-lg tracking-wide">Sound</div>
            <div className="mt-2 text-sm text-muted-foreground">
              Subtle correct/wrong beeps. Controlled here for focus.
            </div>

            <div className="mt-5 flex flex-col sm:flex-row gap-3">
              <GlowButton
                data-testid="settings-sound-toggle"
                variant={muted ? "secondary" : "primary"}
                onClick={toggleMuted}
              >
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                {muted ? "Unmute" : "Mute"}
              </GlowButton>

              <GlowButton
                data-testid="settings-mute"
                variant="secondary"
                onClick={() => {
                  if (!muted) toggleMuted();
                }}
              >
                <VolumeX className="h-4 w-4" />
                Force Mute
              </GlowButton>
            </div>

            <div className="mt-6 rounded-3xl border border-border/60 bg-background/10 p-4 soft-inset">
              <div className="text-xs text-muted-foreground">Current</div>
              <div data-testid="settings-sound-state" className="mt-1 text-sm font-semibold">
                {muted ? "Muted" : "Sound On"}
              </div>
            </div>
          </section>
        </div>
      </AppShell>
    </>
  );
}
