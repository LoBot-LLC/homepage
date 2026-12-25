"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/motion";

export interface AudioPlayerProps {
  /** Path to the audio file, relative to the public directory (e.g. "/audio/anthem.mp3"). */
  src: string;
  /** Accessible label for the player controls. */
  label: string;
  /** Optional fallback text shown when the browser cannot play audio. */
  fallback?: string;
  /** Additional Tailwind classes applied to the outer container. */
  className?: string;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function AudioPlayer({ src, label, fallback, className = "" }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [error, setError] = useState(false);
  const barsRef = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onLoaded = () => setDuration(audio.duration || 0);
    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const onEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      audio.currentTime = 0;
    };
    const onError = () => setError(true);

    audio.addEventListener("loadedmetadata", onLoaded);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);

    return () => {
      audio.removeEventListener("loadedmetadata", onLoaded);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
    };
  }, []);

  // Decorative equalizer bars: transform-only, paused when silent, static for reduced motion.
  useEffect(() => {
    const bars = barsRef.current.filter((bar): bar is HTMLSpanElement => bar !== null);
    if (bars.length === 0) return;

    if (prefersReducedMotion()) {
      gsap.set(bars, { scaleY: isPlaying ? 0.7 : 0.3 });
      return;
    }

    if (!isPlaying) {
      gsap.to(bars, { scaleY: 0.3, duration: 0.25, ease: "power2.out", overwrite: true });
      return;
    }

    const tweens = bars.map((bar, i) =>
      gsap.to(bar, {
        scaleY: 0.35 + ((i % 3) + 1) * 0.2,
        duration: 0.48 + i * 0.07,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        delay: i * 0.05,
      }),
    );
    return () => {
      tweens.forEach((tween) => tween.kill());
    };
  }, [isPlaying]);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }
    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setError(true);
    }
  };

  const seek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;
    const value = Number(e.target.value);
    audio.currentTime = value;
    setCurrentTime(value);
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className={`card relative mx-auto flex max-w-2xl flex-col gap-4 overflow-hidden rounded-2xl p-5 shadow-md ${className}`.trim()}>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-[inherit] bg-gradient-to-br from-brand-400/10 via-transparent to-teal-300/10 transition-opacity duration-500 ease-out ${isPlaying ? "opacity-100" : "opacity-0"}`}
      />
      <audio ref={audioRef} src={src} preload="metadata" className="hidden" aria-label={label} />

      <div className="relative flex items-center gap-4">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? "Pause" : "Play"}
          aria-pressed={isPlaying}
          className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-emerald-400 text-white shadow-[0_8px_20px_rgba(20,184,166,0.35)] transition duration-200 ease-out hover:scale-105 hover:from-brand-600 hover:to-emerald-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 active:scale-95 dark:focus-visible:ring-offset-[#05070d]"
        >
          {isPlaying ? (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="ml-0.5 h-5 w-5" aria-hidden="true">
              <path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14Z" />
            </svg>
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={duration || 0}
            step="any"
            value={currentTime}
            onChange={seek}
            aria-label={label}
            className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-brand-500 dark:bg-white/15"
            style={{ background: `linear-gradient(to right, #14b8a6 ${progress}%, rgba(148,163,184,0.35) ${progress}%)` }}
          />
        </div>

        <div aria-hidden="true" className="flex h-8 shrink-0 items-end gap-1">
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              ref={(el) => {
                barsRef.current[i] = el;
              }}
              className={`h-full w-1 rounded-full bg-gradient-to-t from-brand-500 to-teal-300 transition-colors duration-300 ${isPlaying ? "opacity-100" : "opacity-50"}`}
              style={{ transformOrigin: "bottom", transform: "scaleY(0.3)" }}
            />
          ))}
        </div>
      </div>

      {error && fallback && (
        <p className="relative text-center text-sm text-rose-500" role="alert">
          {fallback}
        </p>
      )}
    </div>
  );
}
