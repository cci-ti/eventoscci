import "server-only";

import { unstable_cache } from "next/cache";

import {
  PUBLIC_CACHE_REVALIDATE_SECONDS,
  PUBLIC_CACHE_TAGS,
  PUBLIC_CACHE_VERSION,
} from "@/features/seo/constants/public-cache.constants";
import { collectSitemapRows } from "@/features/seo/utils/sitemap-pages";
import type { SitemapEntries } from "@/features/seo/types/seo.types";
import { shouldSkipRemoteBuildData } from "@/lib/env/build-env";
import { createPublicSupabaseClient } from "@/lib/supabase/public";

export const getSitemapEntries = unstable_cache(async (): Promise<SitemapEntries> => {
  if (shouldSkipRemoteBuildData()) return { activities: [], courses: [] };

  const client = createPublicSupabaseClient();
  const [activities, courses] = await Promise.all([
    collectSitemapRows((from, to) => client.from("activities")
      .select("id, banner_path, slug, type, updated_at", { count: "exact" })
      .in("status", ["published", "finished"])
      .eq("is_listed", true)
      .not("published_at", "is", null)
      .is("deleted_at", null)
      .order("updated_at", { ascending: false }).order("id").range(from, to),
    (item) => item.type + "/" + item.slug),
    collectSitemapRows((from, to) => client.from("courses")
      .select("id, banner_path, slug, updated_at", { count: "exact" })
      .eq("status", "published")
      .not("published_at", "is", null)
      .is("deleted_at", null)
      .order("updated_at", { ascending: false }).order("id").range(from, to),
    (item) => item.slug),
  ]);
  return { activities, courses };
}, ["public-sitemap-entries-paged", PUBLIC_CACHE_VERSION], {
  revalidate: PUBLIC_CACHE_REVALIDATE_SECONDS,
  tags: [PUBLIC_CACHE_TAGS.sitemap],
});
