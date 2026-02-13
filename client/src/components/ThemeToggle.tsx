import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const isLight = theme === "light";

  return (
    <button
      type="button"
      data-testid="theme-toggle"
      onClick={() => setTheme(isLight ? "dark" : "light")}
      className="
        group relative inline-flex items-center gap-2 rounded-2xl
        border border-border/60 bg-background/15 px-3 py-2
        hover:bg-background/20 hover:border-border
        transition-all duration-300 ease-out
        focus-visible:focus-premium
      "
      aria-label="Toggle theme"
    >
      <span className="relative grid h-8 w-8 place-items-center rounded-xl border border-border/60 bg-background/10 soft-inset">
        {isLight ? (
          <Sun className="h-4 w-4 text-amber-400 transition-transform duration-300 group-hover:rotate-6" />
        ) : (
          <Moon className="h-4 w-4 text-primary transition-transform duration-300 group-hover:-rotate-6" />
        )}
      </span>
      <span className="hidden sm:block text-sm font-semibold">
        {isLight ? "Light" : "Dark"}
      </span>
    </button>
  );
}
