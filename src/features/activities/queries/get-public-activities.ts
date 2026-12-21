import "server-only";

import { getPublicEventPage } from "@/features/activities/queries/get-public-event-page";
import type { ActivityFilters, ActivityListItem, ActivityPublicPage, ActivityType } from "@/features/activities/types/activity.types";

export { ACTIVITY_LIST_SELECT } from "@/features/activities/constants/activity-query.constants";

export function getPublicActivityPage(
  type: ActivityType,
  filters: ActivityFilters,
): Promise<ActivityPublicPage> {
  return getPublicEventPage(type === "event" ? "upcoming" : "training", filters);
}

export async function getFeaturedPublicActivities(type: ActivityType): Promise<ActivityListItem[]> {
  return (await getPublicActivityPage(type, { page: 1 })).activities;
}
