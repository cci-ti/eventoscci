"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  MAX_CONTIGUOUS_PLAYBACK_GAP_SECONDS,
  PROGRESS_PERSIST_INTERVAL_MS,
} from "@/features/progress/constants/progress.constants";
import { updateLessonProgress } from "@/features/progress/mutations/update-lesson-progress";
import type {
  LessonProgressController,
  LessonProgressState,
  UseLessonProgressOptions,
} from "@/features/progress/types/progress.types";
import { clearSnapshot, persistSnapshot, readPendingProgress } from "@/features/progress/utils/pending-progress";
import { clampVideoPosition } from "@/features/progress/utils/progress";

function createInitialState(options: UseLessonProgressOptions): LessonProgressState {
  return {
    courseProgressPercent: options.initialCourseProgressPercent,
    isCompleted: options.initialProgress?.is_completed ?? false,
    lastPositionSeconds: options.initialProgress?.last_position_seconds ?? 0,
    progressPercent: options.initialProgress?.progress_percent ?? 0,
    watchedSeconds: options.initialProgress?.watched_seconds ?? 0,
  };
}

export function useLessonProgress(
  options: UseLessonProgressOptions,
): LessonProgressController {
  const onProgressChange = options.onProgressChange;
  const router = useRouter();
  const [progress, setProgress] = useState(() => createInitialState(options));
  const key = `cci-progress:${options.enrollmentId}:${options.lessonId}`;
  const [status, setStatus] = useState<LessonProgressController["status"]>("synced");
  const [pendingOnEntry] = useState(() => typeof window === "undefined"
    ? null : readPendingProgress(key, options.durationSeconds, progress));
  const flushRequested = useRef(false);
  const restored = useRef(false);
  const version = useRef("");
  const completionRefreshRef = useRef(false);
  const dirtyRef = useRef(false);
  const isPlayingRef = useRef(false);
  const isSavingRef = useRef(false);
  const lastPositionRef = useRef(progress.lastPositionSeconds);
  const previousPlaybackPositionRef = useRef<number | null>(null);
  const viewedSecondsRef = useRef(new Set<number>());
  const watchedSecondsRef = useRef(progress.watchedSeconds);

  const markPending = useCallback(() => {
    dirtyRef.current = true;
    version.current = crypto.randomUUID();
    setStatus((current) => current === "synced" ? "pending" : current);
  }, []);

  const persistProgress = useCallback(async function flush() {
    if (!dirtyRef.current) return;
    const snapshot = {
      lastPositionSeconds: lastPositionRef.current,
      watchedSeconds: watchedSecondsRef.current,
      version: version.current,
    };
    persistSnapshot(key, snapshot);
    if (isSavingRef.current) {
      flushRequested.current = true;
      return;
    }
    dirtyRef.current = false;
    isSavingRef.current = true;
    setStatus("saving");

    try {
      const result = await updateLessonProgress({
        enrollmentId: options.enrollmentId,
        lastPositionSeconds: snapshot.lastPositionSeconds,
        lessonId: options.lessonId,
        watchedSeconds: snapshot.watchedSeconds,
      });
      setProgress(result);
      watchedSecondsRef.current = Math.max(watchedSecondsRef.current, result.watchedSeconds);
      if (result.watchedSeconds < snapshot.watchedSeconds) dirtyRef.current = true;
      else clearSnapshot(key, snapshot.version);
      setStatus(dirtyRef.current ? "pending" : "synced");
      onProgressChange?.(result);
      if (result.courseCompletionReady && !completionRefreshRef.current) {
        completionRefreshRef.current = true;
        router.refresh();
      }
    } catch {
      dirtyRef.current = true;
      setStatus("error");
    } finally {
      isSavingRef.current = false;
      const requested = flushRequested.current;
      flushRequested.current = false;
      if (requested && version.current !== snapshot.version) void flush();
    }
  }, [key, onProgressChange, options.enrollmentId, options.lessonId, router]);

  const onTimeChange = useCallback((positionSeconds: number) => {
    const position = clampVideoPosition(positionSeconds, options.durationSeconds);
    const previousPosition = previousPlaybackPositionRef.current;
    lastPositionRef.current = position;
    previousPlaybackPositionRef.current = positionSeconds;
    markPending();

    if (!isPlayingRef.current) return;
    if (previousPosition === null) {
      const currentSecond = Math.min(position, options.durationSeconds - 1);
      if (!viewedSecondsRef.current.has(currentSecond)) {
        viewedSecondsRef.current.add(currentSecond);
        watchedSecondsRef.current = Math.min(
          watchedSecondsRef.current + 1,
          options.durationSeconds,
        );
      }
      return;
    }
    const gap = positionSeconds - previousPosition;
    if (gap < 0 || gap > MAX_CONTIGUOUS_PLAYBACK_GAP_SECONDS) return;

    const firstSecond = Math.max(Math.floor(previousPosition), 0);
    const lastSecond = Math.min(Math.floor(positionSeconds), options.durationSeconds - 1);
    let addedSeconds = 0;
    for (let second = firstSecond; second <= lastSecond; second += 1) {
      if (viewedSecondsRef.current.has(second)) continue;
      viewedSecondsRef.current.add(second);
      addedSeconds += 1;
    }
    if (!addedSeconds) return;
    watchedSecondsRef.current = Math.min(
      watchedSecondsRef.current + addedSeconds,
      options.durationSeconds,
    );
  }, [markPending, options.durationSeconds]);

  const onPlay = useCallback(() => {
    isPlayingRef.current = true;
    previousPlaybackPositionRef.current = null;
  }, []);

  const onPause = useCallback(() => {
    isPlayingRef.current = false;
    previousPlaybackPositionRef.current = null;
    void persistProgress();
  }, [persistProgress]);

  const onEnded = useCallback(() => {
    isPlayingRef.current = false;
    lastPositionRef.current = options.durationSeconds;
    markPending();
    void persistProgress();
  }, [markPending, options.durationSeconds, persistProgress]);

  useEffect(() => {
    if (!restored.current) {
      restored.current = true;
      const pending = pendingOnEntry;
      if (pending) {
        version.current = pending.version;
        lastPositionRef.current = pending.lastPositionSeconds;
        watchedSecondsRef.current = pending.watchedSeconds;
        dirtyRef.current = true;
        queueMicrotask(() => void persistProgress());
      }
    }
    const interval = window.setInterval(
      () => void persistProgress(),
      PROGRESS_PERSIST_INTERVAL_MS,
    );
    const handlePageHide = () => void persistProgress();
    const onVisibility = () => { if (document.hidden) handlePageHide(); };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("online", handlePageHide);
    window.addEventListener("pagehide", handlePageHide);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("online", handlePageHide);
      window.removeEventListener("pagehide", handlePageHide);
      void persistProgress();
    };
  }, [pendingOnEntry, persistProgress]);

  return {
    status,
    resumeAt: pendingOnEntry?.lastPositionSeconds ?? options.initialProgress?.last_position_seconds ?? 0,
    retry: persistProgress,
    onEnded,
    onPause,
    onPlay,
    onTimeChange,
    progress,
  };
}
