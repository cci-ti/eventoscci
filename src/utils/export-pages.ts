type ExportPage<T> = { data: T[] | null; count: number | null; error: unknown };

export class ExportError extends Error {
  constructor(readonly status: 409 | 413 | 503 = 409) {
    super(status === 413 ? "La exportación supera el límite permitido. Aplica filtros más específicos."
      : status === 409 ? "Los datos cambiaron o están incompletos. Actualiza el listado y vuelve a exportar."
        : "No se pudo leer el reporte completo. Vuelve a intentarlo.");
  }
}

// Always use a freshly built query with deterministic ordering, including the primary key.
export async function readExportRows<T extends { id: string | null }>(
  fetchPage: (from: number, to: number) => PromiseLike<ExportPage<T>>,
  limit = 5000,
  pageSize = 250,
): Promise<T[]> {
  const rows: T[] = [];
  const seen = new Set<string>();
  let total: number | undefined;
  do {
    const { data, count, error } = await fetchPage(rows.length, rows.length + pageSize - 1);
    if (error || !data || count === null) throw new ExportError(503);
    if (count > limit) throw new ExportError(413);
    total ??= count;
    if (count !== total || rows.length + data.length > total || (!data.length && rows.length < total)) {
      throw new ExportError();
    }
    for (const item of data) {
      if (!item.id || seen.has(item.id)) throw new ExportError();
      seen.add(item.id);
      rows.push(item);
    }
  } while (rows.length < total);
  return rows;
}

export async function completeExport(run: () => Promise<Response>): Promise<Response> {
  try {
    return await run();
  } catch (error) {
    if (!(error instanceof ExportError)) throw error;
    return new Response(error.message, {
      status: error.status,
      headers: { "Cache-Control": "private, no-store", "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}
