import type { PlaybackTrackerProps } from "@/features/progress/types/progress.types";

export interface NativeLessonVideoProps extends PlaybackTrackerProps {
  onError?: () => void;
  sourceUrl: string;
}

