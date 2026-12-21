import { Badge } from "@/components/atoms/Badge";
import type { BadgeVariant } from "@/components/atoms/Badge/types/badge.types";
import { SubmitButton } from "@/components/atoms/SubmitButton";
import { Text } from "@/components/atoms/Text";
import { ResponsiveTableFrame } from "@/components/molecules/ResponsiveTableFrame";
import type {
  NotificationActionProps,
  NotificationsTableProps,
} from "@/features/notifications/components/NotificationsTable/types/notifications-table.types";
import { retryNotificationAction, reviewNotificationAction } from "@/features/notifications/mutations/notification.actions";
import type { NotificationStatus } from "@/features/notifications/types/notification.types";
import { needsDeliveryReview } from "@/features/notifications/utils/delivery-review";
import { formatRegistrationDate } from "@/features/registrations/utils/registration-formatters";

const LABELS: Record<NotificationStatus, string> = {
  cancelled: "Cancelada",
  failed: "Fallida",
  pending: "Pendiente",
  processing: "Procesando",
  sent: "Enviada",
};
const VARIANTS: Record<NotificationStatus, BadgeVariant> = {
  cancelled: "neutral",
  failed: "warning",
  pending: "neutral",
  processing: "warning",
  sent: "success",
};

function NotificationAction({ notification }: NotificationActionProps) {
  if (needsDeliveryReview(notification)) {
    return (
      <form action={reviewNotificationAction.bind(null, notification.id, notification.updated_at)} className="min-w-56 space-y-2">
        <p className="break-all font-mono text-xs">{notification.id}</p>
        <label className="block"><input name="verified" required type="checkbox" value="yes" /> Verifiqué este ID en n8n</label>
        <select aria-label="Resultado de la verificación" className="min-h-11 rounded-lg border p-2" defaultValue="" name="decision" required>
          <option disabled value="">Elige el resultado</option>
          <option value="sent">Envío confirmado</option>
          <option value="not_sent">No enviado, habilitar reintento</option>
        </select>
        <SubmitButton pendingLabel="Guardando…" variant="subtle">Guardar verificación</SubmitButton>
      </form>
    );
  }
  const scheduled = notification.event_type === "activity_virtual_session_reminder";
  if (scheduled && notification.status === "pending") {
    return notification.next_attempt_at
      ? <Text size="sm">Programada para {formatRegistrationDate(notification.next_attempt_at)}</Text>
      : "—";
  }
  if (notification.status !== "failed" && notification.status !== "pending") return "—";

  return (
    <form action={retryNotificationAction.bind(null, notification.id)}>
      <SubmitButton pendingLabel="Enviando…" variant="subtle">
        {notification.status === "failed" ? "Reintentar" : "Enviar"}
      </SubmitButton>
    </form>
  );
}

export function NotificationsTable({ notifications }: NotificationsTableProps) {
  if (!notifications.length) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <Text>No hay notificaciones con los filtros seleccionados.</Text>
      </div>
    );
  }

  return (
    <ResponsiveTableFrame className="rounded-3xl" label="Historial de notificaciones">
      <table className="w-full min-w-[1200px] text-left text-sm">
        <thead className="border-b border-cci-100 bg-cci-50 text-slate-600">
          <tr>
            <th className="px-4 py-4">Evento</th>
            <th className="px-4 py-4">Destinatario</th>
            <th className="px-4 py-4">Estado</th>
            <th className="px-4 py-4">Intentos</th>
            <th className="px-4 py-4">Último error</th>
            <th className="px-4 py-4">Creada / enviada</th>
            <th className="px-4 py-4">Acción</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {notifications.map((notification) => (
            <tr key={notification.id}>
              <td className="px-4 py-4 font-mono text-xs">{notification.event_type}</td>
              <td className="px-4 py-4">{notification.recipient_email}</td>
              <td className="px-4 py-4"><Badge variant={VARIANTS[notification.status]}>{needsDeliveryReview(notification) ? "Por verificar" : LABELS[notification.status]}</Badge></td>
              <td className="px-4 py-4">{notification.attempts}</td>
              <td className="max-w-72 px-4 py-4 text-slate-700">{notification.last_error ?? "—"}</td>
              <td className="px-4 py-4">
                <p>{formatRegistrationDate(notification.created_at)}</p>
                <Text size="sm">{notification.sent_at ? formatRegistrationDate(notification.sent_at) : needsDeliveryReview(notification) ? "Entrega incierta" : "Sin enviar"}</Text>
              </td>
              <td className="px-4 py-4"><NotificationAction notification={notification} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </ResponsiveTableFrame>
  );
}
