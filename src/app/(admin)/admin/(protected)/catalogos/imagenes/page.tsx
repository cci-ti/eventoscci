import { z } from "zod";

import { Pagination } from "@/components/molecules/Pagination";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import { requireAdministrator } from "@/features/auth/services/admin-session";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const inventory = z.object({
  total: z.number(),
  items: z.array(z.object({
    bucket_id: z.string(), name: z.string(), created_at: z.string().nullable(), temporary: z.boolean(),
  })),
});

export default async function ImagesPage({ searchParams }: { searchParams: Promise<{ pagina?: string }> }) {
  await requireAdministrator();
  const page = z.coerce.number().int().min(1).max(1000000).catch(1).parse((await searchParams).pagina);
  const client = await createServerSupabaseClient();
  const result = await client.rpc("list_unreferenced_images", { p_page: page });
  const data = inventory.safeParse(result.data).data;
  return (
    <div className="space-y-6">
      <SectionHeading eyebrow="Catálogos" title="Imágenes sin referencias"
        description="Inventario de solo lectura de portadas, programas y fotos sin vínculos en las fichas, incluidas las archivadas." />
      <p className="rounded-2xl bg-cci-50 p-4 text-sm">Recomendamos conservar los temporales al menos 7 días y los históricos
        al menos 90 días desde su retirada. Revisa manualmente el uso y la caché antes de descartar un archivo.
        La fecha de carga no indica cuándo se retiró una imagen. Este informe no elimina archivos.</p>
      {result.error || !data ? <p role="alert">No se pudo consultar el inventario.</p> : <>
        <h2 className="font-bold">Archivos sin referencias · {data.total}</h2>
        <ul className="divide-y divide-cci-100 rounded-2xl bg-white px-5">
          {data.items.map((item) => <li className="space-y-1 py-4 text-sm" key={item.bucket_id + "/" + item.name}>
            <strong>{item.temporary ? "Temporal" : "Histórico"}</strong>
            {item.created_at ? <> · Carga del {new Date(item.created_at).toLocaleDateString("es-PE", { timeZone: "America/Lima" })}</> : null}
            <p className="break-all">{item.bucket_id}/{item.name}</p>
          </li>)}
        </ul>
        <Pagination page={page} pageCount={Math.max(1, Math.ceil(data.total / 30))} pathname="/admin/catalogos/imagenes" />
      </>}
    </div>
  );
}
