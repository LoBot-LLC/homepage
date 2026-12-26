"use client";

import { useEffect, useRef, useState } from "react";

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
  const remaining = duration > 0 ? `-${formatTime(Math.max(0, duration - currentTime))}` : "—";

  return (
    <div className={`glass flex w-full flex-col gap-3 rounded-2xl p-5 sm:p-6 ${className}`.trim()}>
      <audio ref={audioRef} src={src} preload="metadata" className="hidden" aria-label={label} />

      <div className="flex w-full items-center gap-4 sm:gap-6">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? "Pause" : "Play"}
          aria-pressed={isPlaying}
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal-300 to-emerald-400 text-[#02100f] shadow-[0_10px_26px_-10px_rgba(45,212,191,0.8)] transition hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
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
          <div className="flex items-baseline justify-between font-mono tracking-[0.16em] uppercase">
            <span className="text-[11px] text-[var(--ink)]">{formatTime(currentTime)}</span>
            <span className="text-[10px] text-[var(--ink-mute)]">{formatTime(duration)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={duration || 0}
            step="any"
            value={currentTime}
            onChange={seek}
            aria-label={label}
            className="seek mt-2.5"
            style={{ background: `linear-gradient(to right, #2dd4bf ${progress}%, color-mix(in oklab, var(--ink-mute) 30%, transparent) ${progress}%)` }}
          />
          <div className="mt-1.5 flex items-baseline justify-between gap-4">
            <span className="truncate text-[11.5px] text-[var(--ink-mute)]">{label}</span>
            <span className="shrink-0 font-mono text-[9px] tracking-[0.14em] text-[var(--ink-mute)]/70 uppercase">
              {remaining}
            </span>
          </div>
        </div>
      </div>

      {error && fallback && (
        <p className="text-center text-sm text-rose-500" role="alert">
          {fallback}
        </p>
      )}
    </div>
  );
}
