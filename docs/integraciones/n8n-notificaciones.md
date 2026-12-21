# Integración de notificaciones con n8n

La aplicación conserva cada envío transaccional en `notification_outbox`. Un procesador autenticado reclama lotes pendientes y entrega cada notificación al webhook de n8n.

## Variables de entorno

```text
SUPABASE_SERVICE_ROLE_KEY=
N8N_WEBHOOK_URL=
N8N_WEBHOOK_SECRET=
NOTIFICATION_CRON_SECRET=
```

Todas son exclusivas del servidor. `N8N_WEBHOOK_SECRET` se envía a n8n mediante el encabezado `X-Webhook-Secret`. `NOTIFICATION_CRON_SECRET` debe ser un valor largo y diferente; el workflow programado lo envía como `Authorization: Bearer <secreto>`.

## Contrato enviado a n8n

```json
{
  "notification_id": "uuid",
  "event_type": "activity_free_registration_confirmed | activity_group_request_received | activity_paid_preregistration_created | activity_paid_registration_confirmed | activity_virtual_session_reminder | activity_certificate_offer | activity_certificate_request_created | activity_certificate_issued | course_certificate_issued",
  "recipient_email": "participante@example.com",
  "payload": {}
}
```

n8n debe responder con un estado HTTP `2xx` únicamente cuando Gmail haya enviado el mensaje. Una respuesta distinta registra la notificación como fallida. Las entregas transaccionales conservan el reintento manual; los recordatorios programados aplican el reintento automático descrito más abajo.

## Procesamiento en segundo plano

Al confirmar una inscripción individual o grupal, un pago, una asistencia o una emisión, la aplicación responde sin esperar a n8n. Después de la respuesta, procesa hasta 20 avisos pendientes por lote, con un máximo de cinco entregas simultáneas por proceso. Cada entrega comprueba la versión de la fila al reclamarla. El estado de la operación y el del correo se consultan por separado.

Aplicar primero la migración `202612170003_background_outbox.sql`. Los avisos anteriores quedan fuera del nuevo procesamiento automático. Mantener programado `POST /api/internal/notifications/process`, autenticado con `NOTIFICATION_CRON_SECRET`, para continuar los lotes y recuperar trabajo pendiente aunque se interrumpa la petición original. Los correos fallidos continúan bajo revisión y reintento manual.

El procesador también identifica correos inmediatos que llevan al menos 15 minutos en `processing`. Los pasa a revisión sin reenviarlos y devuelve el número de casos nuevos en `review`. Para evitar duplicados, los errores de red, las esperas agotadas y las respuestas HTTP 408 o 5xx de esos envíos se tratan como entregas inciertas. Internamente quedan en `failed` con `next_attempt_at = infinity`, fuera del procesamiento automático. Los recordatorios virtuales mantienen su propio ciclo de reintentos.

En **Notificaciones → Por verificar**, buscar el identificador mostrado en las ejecuciones de n8n y contrastar el resultado del nodo de correo con la bandeja de enviados. Si está entregado, registrar «Envío confirmado». Si hay evidencia de que no se envió, elegir «No enviado, habilitar reintento» y usar «Reintentar» posteriormente. Si no hay certeza, dejarlo en revisión. La verificación requiere un administrador, registra la decisión y no envía correos. La hora registrada al confirmar manualmente corresponde a la verificación. El panel también permite revisar casos vencidos si el programador está detenido.

La tarea específica de recordatorios reclama exclusivamente `activity_virtual_session_reminder`, en lotes de 20. Recupera filas que lleven más de 15 minutos en `processing`, aplica hasta cinco intentos con espera incremental y nunca envía recordatorios de sesiones que ya comenzaron. Antes de reclamar el lote, marca esos recordatorios vencidos como `cancelled` y conserva el motivo en el historial administrativo. La respuesta incluye `cancelled`, `claimed`, `sent` y `failed`. Los demás correos admiten reintento manual desde `/admin/notificaciones`.

La notificación `course_certificate_issued` se encola únicamente después de que el PDF quedó
almacenado. Un error del webhook nunca revierte la matrícula completada ni el certificado emitido.

## Workflow importable

El archivo [`n8n-workflow-eventos-cci.json`](./n8n-workflow-eventos-cci.json) contiene una sola rama:

1. Un webhook `POST /webhook/eventos-cci` que valida el evento, selecciona una plantilla HTML según `event_type`, envía el correo mediante Gmail y responde `200` solo después de la entrega.

El archivo [`n8n-workflow-recordatorios-virtuales.json`](./n8n-workflow-recordatorios-virtuales.json) ejecuta cada cinco minutos el endpoint interno. Después de importarlo se debe crear una credencial Header Auth con:

```text
Name: Authorization
Value: Bearer <mismo NOTIFICATION_CRON_SECRET configurado en Vercel>
```

El código fuente legible del nodo de preparación se conserva en
[`n8n-preparar-correo.js`](./n8n-preparar-correo.js). El JSON importable ya contiene esa misma versión.

Los correos de inscripción presentan la certificación de manera condicional:

- `included`: informa que el certificado está incluido y no muestra una llamada comercial;
- `optional_paid`: muestra la tarifa capturada; si el checkbox fue marcado, confirma que la solicitud ya está registrada y, una vez confirmada la participación, enlaza al resultado seguro para continuar por WhatsApp;
- `none`: mantiene el correo sin referencias al certificado.

El evento `activity_certificate_offer` se crea una sola vez al pasar una asistencia confirmada a
`attended`. El evento `activity_certificate_request_created` se dirige al correo del responsable y
no sustituye el aviso persistente de la vista de inscripciones. Un fallo de cualquiera de estos correos
queda en `notification_outbox` y nunca revierte asistencia ni solicitud.

## Acceso virtual

- Una inscripción gratuita confirmada recibe fechas, modalidad y enlace virtual en su primer correo.
- Una preinscripción pagada nunca recibe el enlace; se incorpora únicamente al correo emitido después de la confirmación administrativa.
- Los correos confirmados y cada recordatorio muestran la URL de acceso completa y clicable debajo del botón, con instrucciones para copiarla si el botón no abre la sesión. La página de resultado protegido muestra la misma URL y permite copiarla con un clic.
- Las actividades híbridas muestran tanto la sede como el acceso virtual.
- El botón de acceso y la acción del certificado son independientes y pueden aparecer juntos.
- Se programa un recordatorio por cada sesión que se encuentre a más de una hora al momento de confirmar la inscripción.
- Si la confirmación ocurre faltando una hora o menos, el correo de confirmación es suficiente y no se crea un segundo envío inmediato.
- Los recordatorios pendientes se actualizan al cambiar el enlace o las fechas; los ya enviados se conservan como historial.
- El procesador programado ofrece entrega con reintentos, pero sigue siendo un sistema de entrega al menos una vez: una interrupción después del envío y antes de guardar el estado podría producir excepcionalmente un duplicado.

Después de importarlo en n8n se deben configurar estas credenciales desde la interfaz. El workflow ya utiliza el dominio canónico `https://eventosycursos.camaraica.org.pe`:

| Nodo | Credencial | Configuración |
| --- | --- | --- |
| `Recibir notificación CCI` | Header Auth | Nombre `X-Webhook-Secret`; valor igual a `N8N_WEBHOOK_SECRET` de Vercel. |
| `Enviar correo Gmail` | Gmail OAuth2 | Cuenta institucional de Google autorizada para enviar los mensajes. |
| `Procesar recordatorios vencidos` | Header Auth | Nombre `Authorization`; valor `Bearer ` seguido por `NOTIFICATION_CRON_SECRET`. |

Al activar el workflow, la URL de producción mostrada por el nodo Webhook debe guardarse como `N8N_WEBHOOK_URL` en Vercel. No se debe usar la URL temporal que contiene `/webhook-test/`.

## Decisión sobre fechas en certificados

Los certificados de actividades pueden mostrar sus fechas según la plantilla. Los cursos del campus son virtuales y sus certificados siempre omiten las fechas, incluso si la configuración visual de la plantilla las habilita.

## Certificados de ponentes (Hito 18)

Se admite `speaker_certificate_issued` en el workflow existente. Requiere `activity_title`, `participant_name`, `certificate_code` y `certificate_url` HTTPS; `condition` es el rol certificado. El correo agradece su contribución y enlaza al certificado, sin pagos ni inscripción. Desde `202610230003`, la plataforma exige correo privado válido para emisiones nuevas y para finalizar pendientes, y crea la notificación automáticamente. Los perfiles incompletos se pueden guardar, pero no emitir. Esta validación no requiere cambiar el workflow. Actualizar «Preparar correo» antes de las primeras emisiones si aún no incluye este evento.
