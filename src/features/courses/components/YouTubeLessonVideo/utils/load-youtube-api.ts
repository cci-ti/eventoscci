import type { YouTubeApi } from "@/features/courses/components/YouTubeLessonVideo/types/youtube-lesson-video.types";

let youtubeApiPromise: Promise<YouTubeApi> | null = null;

export function loadYouTubeApi(): Promise<YouTubeApi> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (youtubeApiPromise) return youtubeApiPromise;

  youtubeApiPromise = new Promise<YouTubeApi>((resolve, reject) => {
    const previousCallback = window.onYouTubeIframeAPIReady;
    const script = document.querySelector<HTMLScriptElement>('script[src="https://www.youtube.com/iframe_api"]') ?? document.createElement("script");
    function cleanup() {
      window.clearTimeout(timer);
      window.onYouTubeIframeAPIReady = previousCallback;
      script.removeEventListener("error", fail);
    }
    function fail() {
      cleanup();
      script.remove();
      reject(new Error("YouTube no disponible"));
    }
    const timer = window.setTimeout(fail, 15000);
    script.addEventListener("error", fail);
    window.onYouTubeIframeAPIReady = () => {
      if (!window.YT?.Player) return fail();
      cleanup();
      resolve(window.YT);
      previousCallback?.();
    };
    if (script.isConnected) return;
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    document.head.appendChild(script);
  }).catch((error) => {
    youtubeApiPromise = null;
    throw error;
  });

  return youtubeApiPromise;
}

