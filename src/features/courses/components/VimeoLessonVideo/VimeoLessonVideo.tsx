"use client";

import Player from "@vimeo/player";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import type { VimeoLessonVideoProps } from "@/features/courses/components/VimeoLessonVideo/types/vimeo-lesson-video.types";

export function VimeoLessonVideo({
  initialPositionSeconds,
  onEnded,
  onPause,
  onPlay,
  onTimeChange,
  title,
  videoId,
}: VimeoLessonVideoProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const playback = useEffectEvent(() => ({ initialPositionSeconds, onEnded, onPause, onPlay, onTimeChange }));

  useEffect(() => {
    let disposed = false;
    const resumeAt = playback().initialPositionSeconds;
    if (!containerRef.current) return;
    const target = document.createElement("div");
    containerRef.current.replaceChildren(target);
    const player = new Player(target, {
      byline: false,
      id: videoId,
      responsive: true,
      title: false,
    });
    player.on("play", () => { if (!disposed) playback().onPlay(); });
    player.on("pause", (event) => {
      if (disposed) return;
      playback().onTimeChange(event.seconds);
      playback().onPause();
    });
    player.on("ended", (event) => {
      if (disposed) return;
      playback().onTimeChange(event.seconds);
      playback().onEnded();
    });
    player.on("timeupdate", (event) => { if (!disposed) playback().onTimeChange(event.seconds); });
    const timeout = window.setTimeout(() => { if (!disposed) setFailed(true); }, 15000);
    void player.ready().then(() => {
      window.clearTimeout(timeout);
      if (disposed) return;
      setFailed(false);
      if (resumeAt > 0) void player.setCurrentTime(resumeAt).catch(() => undefined);
    }).catch(() => { if (!disposed) setFailed(true); });

    return () => {
      disposed = true;
      window.clearTimeout(timeout);
      void player.destroy();
    };
  }, [attempt, videoId]);

  return (
    <>
      <div aria-label={title} className="aspect-video overflow-hidden rounded-2xl bg-black [&_iframe]:h-full [&_iframe]:w-full" ref={containerRef} />
      {failed ? (
        <p className="text-amber-200" role="alert">
          No se pudo cargar el video de Vimeo.{" "}
          <button className="underline" onClick={() => { setFailed(false); setAttempt((value) => value + 1); }} type="button">Reintentar</button>
        </p>
      ) : null}
    </>
  );
}
