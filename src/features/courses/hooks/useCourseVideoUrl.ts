"use client";

import { useEffect, useState } from "react";

import { COURSE_VIDEO_BUCKET } from "@/features/courses/constants/course.constants";
import type { Lesson } from "@/features/courses/types/course.types";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

interface VideoState {
  path: string;
  attempt: number;
  url?: string;
  error?: string;
}

// Each visit requests a fresh signature under the current student's permissions.
// Do not interrupt long, buffered playback by replacing the URL on a timer.
export function useCourseVideoUrl(lesson?: Lesson) {
  const path = lesson?.video_provider === "supabase" ? lesson.video_storage_path : null;
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<VideoState>();
  useEffect(() => {
    if (!path) return;
    let active = true;
    async function sign(storagePath: string) {
      try {
        const client = createBrowserSupabaseClient();
        const { data, error } = await client.storage.from(COURSE_VIDEO_BUCKET).createSignedUrl(storagePath, 3600);
        if (error || !data?.signedUrl) throw new Error();
        if (active) setState({ path: storagePath, attempt, url: data.signedUrl });
      } catch {
        if (active) setState({ path: storagePath, attempt, error: "No fue posible abrir el video privado." });
      }
    }
    void sign(path);
    return () => { active = false; };
  }, [path, attempt]);

  if (!path) return { isLoading: false };
  if (state?.path !== path || state.attempt !== attempt) return { isLoading: true };
  return {
    isLoading: false, url: state.url, error: state.error,
    retry: () => setAttempt((value) => value + 1),
    onError: () => setState({ path, attempt, error: "El enlace del video dejó de funcionar. Puedes solicitar uno nuevo." }),
  };
}
