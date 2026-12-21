import type { Lesson } from "@/features/courses/types/course.types";
import type { VideoSource } from "@/features/courses/types/course-content.types";

export function httpsLink(value: string): URL | null {
  if (!/^https:\/\/[^/?#\s\\]+/i.test(value) || /[\s\\]/.test(value)) return null;
  try {
    const url = new URL(value);
    return url.hostname && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

export function videoPreview(provider: string, value: string): string | null {
  const raw = value.trim();
  const url = httpsLink(raw);
  if (provider === "external") return url?.href ?? null;
  let id = raw;
  if (url) {
    const host = url.hostname.replace(/^(www\.|m\.)/, "");
    if (provider === "youtube" && host === "youtu.be") {
      id = url.pathname.match(/^\/([^/]+)\/?$/)?.[1] ?? "";
    } else if (provider === "youtube" && ["youtube.com", "youtube-nocookie.com"].includes(host)) {
      id = url.pathname === "/watch" ? url.searchParams.get("v") ?? ""
        : url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)\/?$/)?.[1] ?? "";
    } else if (provider === "vimeo" && ["vimeo.com", "player.vimeo.com"].includes(host)) {
      id = url.pathname.match(/^\/(?:video\/)?(\d+)\/?$/)?.[1] ?? "";
    } else return null;
  }
  if (provider === "youtube" && /^[a-zA-Z0-9_-]{11}$/.test(id)) return "https://www.youtube-nocookie.com/embed/" + id;
  if (provider === "vimeo" && /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id))) return "https://player.vimeo.com/video/" + id;
  return null;
}

export function normalizeVideoAssetId(value: string): string {
  const trimmed = value.trim();
  try {
    const url = new URL(trimmed);
    if (url.hostname === "youtu.be") return url.pathname.split("/").filter(Boolean)[0] ?? "";
    if (["youtube.com", "www.youtube.com", "m.youtube.com", "www.youtube-nocookie.com", "youtube-nocookie.com"].includes(url.hostname)) {
      return url.searchParams.get("v") ?? url.pathname.split("/").filter(Boolean).at(-1) ?? "";
    }
    if (url.hostname.includes("vimeo.com")) return url.pathname.split("/").filter(Boolean).at(-1) ?? "";
  } catch {
    return trimmed.replace(/[^a-zA-Z0-9_-]/g, "");
  }
  return trimmed.replace(/[^a-zA-Z0-9_-]/g, "");
}

export function getLessonVideoSource(lesson: Lesson, signedStorageUrl?: string): VideoSource | null {
  if (lesson.video_provider === "youtube" && lesson.video_asset_id) {
    return { kind: "embed", url: `https://www.youtube-nocookie.com/embed/${normalizeVideoAssetId(lesson.video_asset_id)}` };
  }
  if (lesson.video_provider === "vimeo" && lesson.video_asset_id) {
    return { kind: "embed", url: `https://player.vimeo.com/video/${normalizeVideoAssetId(lesson.video_asset_id)}` };
  }
  if (lesson.video_provider === "external" && lesson.video_asset_id && httpsLink(lesson.video_asset_id)) {
    return { kind: "native", url: lesson.video_asset_id };
  }
  if (lesson.video_provider === "supabase" && signedStorageUrl) {
    return { kind: "native", url: signedStorageUrl };
  }
  return null;
}
