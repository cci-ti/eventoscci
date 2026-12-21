import type { LessonProgressState } from "@/features/progress/types/progress.types";

export interface PendingProgress {
  lastPositionSeconds: number;
  watchedSeconds: number;
  version: string;
}

export function readPendingProgress(key: string, duration: number, confirmed: LessonProgressState) {
  try {
    const item: PendingProgress | null = JSON.parse(sessionStorage.getItem(key) ?? "null");
    if (!item || typeof item.version !== "string"
      || ![item.lastPositionSeconds, item.watchedSeconds].every((n) => Number.isInteger(n) && n >= 0 && n <= duration)
      || item.watchedSeconds < confirmed.watchedSeconds) return null;
    return item;
  } catch {
    return null;
  }
}

export function persistSnapshot(key: string, snapshot: PendingProgress) {
  try { sessionStorage.setItem(key, JSON.stringify(snapshot)); } catch { /* In-memory retry remains available. */ }
}

export function clearSnapshot(key: string, version: string) {
  try {
    if (JSON.parse(sessionStorage.getItem(key) ?? "null")?.version === version) sessionStorage.removeItem(key);
  } catch { /* Storage can be unavailable in private mode. */ }
}
