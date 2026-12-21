import type {
  ActivityFilters,
  ActivityListItem,
} from "@/features/activities/types/activity.types";

import { isActivityWithinPublicWindow } from "@/features/activities/utils/activity-lifecycle";

function matchesQuery(activity: ActivityListItem, query: string): boolean {
  const searchable = [
    activity.title,
    activity.short_description ?? "",
    activity.category?.name ?? "",
  ]
    .join(" ")
    .toLocaleLowerCase("es-PE");

  return searchable.includes(query.toLocaleLowerCase("es-PE"));
}

function matchesDate(activity: ActivityListItem, date: string): boolean {
  const limaMidnight = Date.parse(`${date}T00:00:00-05:00`);
  return activity.dates.some((item) => !item.deleted_at && Date.parse(item.starts_at) >= limaMidnight);
}

export function filterAndSortActivities(
  activities: ActivityListItem[],
  filters: ActivityFilters,
  now = new Date(),
): ActivityListItem[] {
  function sessionTime(activity: ActivityListItem) {
    const dates = activity.dates.filter((d) => !d.deleted_at);
    const upcoming = dates.filter((d) => Date.parse(d.ends_at ?? d.starts_at) > now.getTime()
      && (!filters.date || Date.parse(d.starts_at) >= Date.parse(`${filters.date}T00:00:00-05:00`)));
    return {
      next: Math.min(...upcoming.map((d) => Date.parse(d.starts_at))),
      last: Math.max(...dates.map((d) => Date.parse(d.ends_at ?? d.starts_at))),
    };
  }
  return activities
    .filter((activity) => isActivityWithinPublicWindow(activity.dates, now))
    .filter((activity) => !filters.query || matchesQuery(activity, filters.query))
    .filter((activity) => !filters.date || matchesDate(activity, filters.date))
    .sort((first, second) => {
      const a = sessionTime(first);
      const b = sessionTime(second);
      return a.next - b.next || (a.next === Infinity ? b.last - a.last : 0) || first.id.localeCompare(second.id);
    });
}
