import { useCallback, useEffect, useMemo, useState } from "react";

const LS_KEY = "mathsprint:sound-muted:v1";

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n));
}

function createBeep(frequency: number, durationMs: number, type: OscillatorType) {
  const AudioContextImpl = window.AudioContext || (window as any).webkitAudioContext;
  const ctx = new AudioContextImpl();
  const o = ctx.createOscillator();
  const g = ctx.createGain();

  o.type = type;
  o.frequency.value = frequency;
  g.gain.value = 0.0001;

  o.connect(g);
  g.connect(ctx.destination);

  const now = ctx.currentTime;
  const duration = durationMs / 1000;

  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(clamp01(0.22), now + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  o.start(now);
  o.stop(now + duration + 0.02);

  o.onended = () => {
    try {
      ctx.close();
    } catch {
      // ignore
    }
  };
}

export function useSound() {
  const [muted, setMuted] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      return raw ? raw === "1" : false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, muted ? "1" : "0");
    } catch {
      // ignore
    }
  }, [muted]);

  const toggleMuted = useCallback(() => setMuted((m) => !m), []);

  const playCorrect = useCallback(() => {
    if (muted) return;
    try {
      createBeep(740, 90, "triangle");
      setTimeout(() => createBeep(980, 90, "sine"), 70);
    } catch {
      // ignore audio errors (autoplay policies, etc.)
    }
  }, [muted]);

  const playWrong = useCallback(() => {
    if (muted) return;
    try {
      createBeep(220, 130, "sawtooth");
      setTimeout(() => createBeep(160, 160, "square"), 90);
    } catch {
      // ignore
    }
  }, [muted]);

  return useMemo(
    () => ({ muted, toggleMuted, playCorrect, playWrong }),
    [muted, toggleMuted, playCorrect, playWrong],
  );
}
