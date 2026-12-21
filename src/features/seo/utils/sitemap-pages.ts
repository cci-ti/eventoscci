type SitemapPage<T> = { count: number | null; data: T[] | null; error: unknown };

// Supabase may cap a response below the requested size. Advance by the actual rows.
export async function collectSitemapRows<T extends { id: string; slug: string }>(
  load: (from: number, to: number) => PromiseLike<SitemapPage<T>>,
  route: (row: T) => string,
): Promise<T[]> {
  const entries: T[] = [];
  const ids = new Set<string>();
  const paths = new Set<string>();
  let total: number | undefined;
  do {
    const { count, data, error } = await load(entries.length, entries.length + 499);
    if (error || !data || count === null) throw new Error("No se pudo leer el mapa del sitio.", { cause: error });
    total ??= count;
    if (count !== total || entries.length + data.length > total || (!data.length && total > entries.length)) {
      throw new Error("El catálogo cambió mientras se generaba el mapa del sitio.");
    }
    for (const entry of data) {
      const path = route(entry);
      if (ids.has(entry.id) || paths.has(path)) throw new Error("Hay entradas repetidas en el mapa del sitio.");
      entries.push(entry);
      ids.add(entry.id);
      paths.add(path);
    }
  } while (entries.length < total);
  return entries;
}
