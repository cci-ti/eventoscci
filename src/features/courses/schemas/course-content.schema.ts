import { httpsLink, videoPreview } from "@/features/courses/utils/video";
import { z } from "zod";

import { FIELD_LIMITS, maximumCharactersMessage } from "@/constants/field-limits";

export const moduleFormSchema = z.object({
  courseId: z.uuid(),
  description: z.string().trim(),
  id: z.union([z.uuid(), z.literal("")]),
  isPublished: z.boolean(),
  sortOrder: z.number().int().nonnegative(),
  title: z.string().trim().min(3, "El título debe tener al menos 3 caracteres.").max(FIELD_LIMITS.contentTitle, maximumCharactersMessage(FIELD_LIMITS.contentTitle)),
});

export const lessonFormSchema = z.object({
  courseId: z.uuid(),
  description: z.string().trim(),
  durationSeconds: z.number().int().positive().nullable(),
  id: z.union([z.uuid(), z.literal("")]),
  isPublished: z.boolean(),
  isRequired: z.boolean(),
  moduleId: z.uuid(),
  sortOrder: z.number().int().nonnegative(),
  title: z.string().trim().min(3, "El título debe tener al menos 3 caracteres.").max(FIELD_LIMITS.contentTitle, maximumCharactersMessage(FIELD_LIMITS.contentTitle)),
  videoAssetId: z.string().trim(),
  videoProvider: z.enum(["youtube", "vimeo", "external", "supabase"]),
  videoStoragePath: z.string().trim(),
}).superRefine((data, context) => {
  if (data.isPublished && data.isRequired && data.durationSeconds === null) {
    context.addIssue({ code: "custom", message: "Indica la duración para publicar una clase obligatoria.", path: ["durationSeconds"] });
  }
  if (data.videoProvider !== "supabase" && !data.videoAssetId) {
    context.addIssue({ code: "custom", message: "Indica el identificador o URL del video.", path: ["videoAssetId"] });
  }
  if (data.videoProvider !== "supabase" && data.videoAssetId && !videoPreview(data.videoProvider, data.videoAssetId)) {
    context.addIssue({ code: "custom", message: data.videoProvider === "external" ? "Usa una URL HTTPS válida." : "Revisa el identificador o el enlace HTTPS del proveedor seleccionado.", path: ["videoAssetId"] });
  }
  if (data.videoProvider === "supabase" && !data.videoStoragePath) {
    context.addIssue({ code: "custom", message: "Indica la ruta del video en Storage.", path: ["videoStoragePath"] });
  }
});

export const materialMetadataSchema = z.object({
  courseId: z.uuid(),
  description: z.string().trim(),
  externalUrl: z.string().trim(),
  fileSizeBytes: z.number().int().nonnegative().nullable(),
  materialId: z.union([z.uuid(), z.literal("")]),
  materialType: z.enum(["file", "external_link"]),
  mimeType: z.string().trim(),
  sortOrder: z.number().int().nonnegative(),
  storagePath: z.string().trim(),
  title: z.string().trim().min(3, "El título debe tener al menos 3 caracteres.").max(FIELD_LIMITS.contentTitle, maximumCharactersMessage(FIELD_LIMITS.contentTitle)),
}).superRefine((data, context) => {
  if (data.materialType === "file" && !data.storagePath) {
    context.addIssue({ code: "custom", message: "Sube un archivo para continuar.", path: ["storagePath"] });
  }
  if (data.materialType === "external_link" && !httpsLink(data.externalUrl)) {
    context.addIssue({ code: "custom", message: "Usa una URL HTTPS válida.", path: ["externalUrl"] });
  }
});

export const deleteCourseContentSchema = z.object({
  courseId: z.uuid(),
  id: z.uuid(),
});
