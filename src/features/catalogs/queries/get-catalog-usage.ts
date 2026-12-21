import "server-only";

import { z } from "zod";

import type { CatalogKind } from "@/features/catalogs/types/catalog.types";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const usage = z.object({
  certificates: z.number(),
  items: z.array(z.object({
    id: z.uuid(), title: z.string(), status: z.string(), kind: z.enum(["event", "training", "course"]),
  })),
});

export type CatalogUsage = z.infer<typeof usage>;

export async function getCatalogUsage(kind: CatalogKind, id: string): Promise<CatalogUsage | null> {
  try {
    const client = await createServerSupabaseClient();
    const { data, error } = await client.rpc("get_catalog_usage", { p_kind: kind, p_id: id });
    return error ? null : usage.parse(data);
  } catch {
    return null;
  }
}
