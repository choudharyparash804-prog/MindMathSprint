import { Volume2, VolumeX } from "lucide-react";
import { useSound } from "@/hooks/use-sound";

export default function SoundToggle() {
  const { muted, toggleMuted } = useSound();

  return (
    <button
      type="button"
      data-testid="sound-toggle"
      onClick={toggleMuted}
      className="
        group relative inline-flex items-center gap-2 rounded-2xl
        border border-border/60 bg-background/15 px-3 py-2
        hover:bg-background/20 hover:border-border
        transition-all duration-300 ease-out
        focus-visible:focus-premium
      "
      aria-label="Toggle sound"
    >
      <span className="relative grid h-8 w-8 place-items-center rounded-xl border border-border/60 bg-background/10 soft-inset">
        {muted ? (
          <VolumeX className="h-4 w-4 text-muted-foreground transition-transform duration-300 group-hover:scale-110" />
        ) : (
          <Volume2 className="h-4 w-4 text-emerald-300 transition-transform duration-300 group-hover:scale-110" />
        )}
      </span>
      <span className="hidden sm:block text-sm font-semibold">
        {muted ? "Muted" : "Sound"}
      </span>
    </button>
  );
}
