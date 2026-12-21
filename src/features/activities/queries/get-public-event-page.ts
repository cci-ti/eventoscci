import "server-only";

import { unstable_cache } from "next/cache";

import { PUBLIC_ACTIVITY_PAGE_SIZE, PUBLIC_ACTIVITY_STATUSES } from "@/features/activities/constants/activity.constants";
import { ACTIVITY_LIST_SELECT } from "@/features/activities/constants/activity-query.constants";
import { publicEventPageSchema } from "@/features/activities/schemas/event-catalog.schema";
import type { ActivityFilters, ActivityPublicPage } from "@/features/activities/types/activity.types";
import { getEventCatalogArguments } from "@/features/activities/utils/event-catalog-arguments";
import type { EventCatalogView } from "@/features/activities/types/event-catalog.types";
import { PUBLIC_CACHE_REVALIDATE_SECONDS, PUBLIC_CACHE_TAGS, PUBLIC_CACHE_VERSION } from "@/features/seo/constants/public-cache.constants";
import { createPublicSupabaseClient } from "@/lib/supabase/public";

export const getPublicEventPage = unstable_cache(
  async (view: EventCatalogView | "training", filters: ActivityFilters, pageSize = PUBLIC_ACTIVITY_PAGE_SIZE): Promise<ActivityPublicPage> => {
    const emptyPage = { activities: [], page: filters.page, pageCount: 1, total: 0 };
    const training = view === "training";
    const args = getEventCatalogArguments(training ? "upcoming" : view, filters, pageSize);
    if (!args) return emptyPage;
    const client = createPublicSupabaseClient();
    const { data, error } = training
      ? await client.rpc("get_public_training_page", {
          p_page: args.p_page, p_page_size: args.p_page_size, p_category_id: args.p_category_id,
          p_modality: args.p_modality, p_is_free: args.p_is_free, p_date: args.p_date, p_query: args.p_query,
        })
      : await client.rpc("get_public_event_page", args);
    if (error) throw new Error("No fue posible consultar la agenda de actividades.", { cause: error });
    const result = publicEventPageSchema.parse(data);
    const page = { ...emptyPage, pageCount: Math.max(1, Math.ceil(result.total / pageSize)), total: result.total };
    if (!result.activity_ids.length) return page;

    const details = client.from("activities")
      .select(ACTIVITY_LIST_SELECT)
      .in("id", result.activity_ids)
      .eq("type", training ? "training" : "event")
      .eq("is_listed", true)
      .in("status", training ? PUBLIC_ACTIVITY_STATUSES : view === "past" ? ["published", "finished"] : ["published", "cancelled"])
      .is("deleted_at", null)
      .not("published_at", "is", null)
      .is("activity_dates.deleted_at", null);
    // Only show sessions that match the same local date as the training count.
    if (training && args.p_date) details.gte("activity_dates.starts_at", `${args.p_date}T00:00:00-05:00`);
    const { data: activities, error: detailError } = await details;
    if (detailError) throw new Error("No fue posible consultar las fichas de actividades.", { cause: detailError });
    const byId = new Map((activities ?? []).map((activity) => [activity.id, activity]));
    return { ...page, activities: result.activity_ids.flatMap((id) => {
      const activity = byId.get(id);
      return activity ? [activity] : [];
    }) };
  }, ["public-event-page", PUBLIC_CACHE_VERSION], {
    revalidate: PUBLIC_CACHE_REVALIDATE_SECONDS,
    tags: [PUBLIC_CACHE_TAGS.activities],
  },
);
