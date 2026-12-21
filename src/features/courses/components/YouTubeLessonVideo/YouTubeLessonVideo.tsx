"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";

import type {
  YouTubeLessonVideoProps,
  YouTubePlayerInstance,
  YouTubePlayerStateEvent,
} from "@/features/courses/components/YouTubeLessonVideo/types/youtube-lesson-video.types";
import { loadYouTubeApi } from "@/features/courses/components/YouTubeLessonVideo/utils/load-youtube-api";

const YOUTUBE_PROGRESS_POLL_MS = 1_000;

export function YouTubeLessonVideo({
  initialPositionSeconds,
  onEnded,
  onPause,
  onPlay,
  onTimeChange,
  title,
  videoId,
}: YouTubeLessonVideoProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // Progress refreshes must not replace an active player.
  const playback = useEffectEvent(() => ({ initialPositionSeconds, onEnded, onPause, onPlay, onTimeChange }));

  useEffect(() => {
    const resumeAt = playback().initialPositionSeconds;
    let player: YouTubePlayerInstance | null = null;
    let pollId: number | null = null;
    let disposed = false;

    const stopPolling = () => {
      if (pollId === null) return;
      window.clearInterval(pollId);
      pollId = null;
    };
    const handleStateChange = (event: YouTubePlayerStateEvent) => {
      if (disposed) return;
      const state = window.YT?.PlayerState;
      if (!state) return;
      if (event.data === state.PLAYING) {
        playback().onPlay();
        stopPolling();
        pollId = window.setInterval(
          () => playback().onTimeChange(event.target.getCurrentTime()),
          YOUTUBE_PROGRESS_POLL_MS,
        );
      }
      if (event.data === state.PAUSED) {
        playback().onTimeChange(event.target.getCurrentTime());
        stopPolling();
        playback().onPause();
      }
      if (event.data === state.ENDED) {
        playback().onTimeChange(event.target.getCurrentTime());
        stopPolling();
        playback().onEnded();
      }
    };

    void loadYouTubeApi().then((api) => {
      if (disposed || !containerRef.current) return;
      // YouTube replaces its target node with an iframe. Keep React's container intact.
      const target = document.createElement("div");
      containerRef.current.replaceChildren(target);
      player = new api.Player(target, {
        events: {
          onError: () => { if (!disposed) setFailed(true); },
          onReady: (event) => {
            if (!disposed && resumeAt > 0) {
              event.target.seekTo(resumeAt, true);
            }
          },
          onStateChange: handleStateChange,
        },
        height: "100%",
        host: "https://www.youtube-nocookie.com",
        playerVars: { playsinline: 1, rel: 0 },
        videoId,
        width: "100%",
      });
    }).catch(() => { if (!disposed) setFailed(true); });

    return () => {
      disposed = true;
      stopPolling();
      player?.destroy();
    };
  }, [attempt, videoId]);

  return (
    <>
      <div aria-label={title} className="aspect-video overflow-hidden rounded-2xl bg-black" ref={containerRef} />
      {failed ? (
        <p className="text-amber-200" role="alert">
          No se pudo cargar el video de YouTube.{" "}
          <button className="underline" onClick={() => { setFailed(false); setAttempt((value) => value + 1); }} type="button">Reintentar</button>
        </p>
      ) : null}
    </>
  );
}
