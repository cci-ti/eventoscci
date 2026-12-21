import "server-only";

import { getPublicActivityBySlug } from "@/features/activities/queries/get-public-activity";
import type { ActivityType } from "@/features/activities/types/activity.types";
import { logger } from "@/lib/observability/logger";

// Supplement an already authorized result only with fields from the public activity.
// The private connection URL must come exclusively from the secure registration RPC.
export async function getResultDetails(type: ActivityType, slug: string) {
  try {
    const activity = await getPublicActivityBySlug(type, slug);
    if (!activity) return;
    const now = Date.now();
    return {
      inactive: activity.status !== "published",
      paymentNote: activity.payment_note,
      modality: activity.modality,
      venue: activity.venue?.name ?? activity.location_name,
      address: activity.venue?.address ?? activity.address,
      reference: activity.venue?.reference,
      sessions: activity.dates.filter((date) => !date.deleted_at && (date.ends_at
        ? Date.parse(date.ends_at) : Date.parse(date.starts_at) + 8 * 3600000) > now)
        .map(({ starts_at, ends_at, label }) => ({ starts_at, ends_at, label }))
        .sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at)),
    };
  } catch {
    logger.warn("registration_public_details_unavailable");
  }
}

export type ResultDetails = Awaited<ReturnType<typeof getResultDetails>>;
