# Matriz de pruebas y aceptación del MVP

## Criterio de salida

No se libera una versión con defectos críticos o altos abiertos. Los resultados se registran como `APROBADO`, `FALLIDO`, `BLOQUEADO` o `NO EJECUTADO`, junto con fecha, commit, ambiente y evidencia.

## Cobertura automatizada

| Área | Evidencia automatizada | Cobertura principal |
|---|---|---|
| Fundación | `001_core_schema_test.sql` | Tablas, constraints, triggers, RLS y catálogos |
| Actividades | `002_activities_schema_test.sql` | Creación, publicación, fechas, precios y exposición pública |
| Inscripciones | `003_registrations_schema_test.sql` | Gratuita, pagada, cupo final, duplicado y periodo cerrado |
| Operación | `004_operational_management_test.sql` | Confirmación, cancelación, asistencia, búsqueda y auditoría |
| Certificados y notificaciones | `005_certificates_notifications_test.sql` | Elegibilidad, snapshots, unicidad, revocación y reintentos |
| Auth | `006_student_authentication_test.sql` | Alta, reutilización de persona, roles y cuenta inactiva |
| Campus | `007_courses_campus_test.sql` | Cursos, contenido, matrícula gratuita y acceso pagado |
| Progreso | `008_lesson_progress_test.sql` | Recuperación, 89/90 %, monotonía y consolidación |
| Quizzes | `009_quizzes_academic_approval_test.sql` | Respuestas privadas, 80 %, intentos e idempotencia |
| Finalización | `010_course_completion_certificates_ratings_test.sql` | Cierre, certificado, rating y revocación |
| Seguridad | `011_security_rls_access_control_test.sql` | Matriz visitante/Student/Operator/Admin y Storage |
| Producción | `012_production_readiness_test.sql` | Agregaciones operativas, permisos e índices finales |
| Regeneración de certificados | `016_certificate_regeneration_test.sql` | Corrección auditada, identidad pública, permisos y listados paginados |
| Certificados opcionales | `020_optional_activity_certificates_test.sql` | Modalidad y tarifa capturadas, solicitud segura e idempotente, auditoría y oferta posterior a la asistencia |
| Solicitud y pago manual del certificado | `023_activity_certificate_payment_tracking_test.sql` | Solicitud administrativa, pago externo verificado, reversión con motivo, permisos, idempotencia y estados comerciales para emisión |
| Perfiles de inscripción y sugerencias | `024_registration_participant_profiles_test.sql` | Profesional, estudiante y asociado; tarifa general estudiantil, snapshots, preservación de datos y sugerencia opcional |
| Inscripción estudiantil por actividad | `035_activity_student_registration_policy_test.sql`, `tests/unit/activity-student-registration.test.ts` | Configuración por evento/capacitación, compatibilidad con clientes antiguos y rechazo atómico del perfil estudiante |
| Eventos exclusivos y padrón | `025_member_group_events_test.sql`, `026_member_roster_version_test.sql` | Inscripción grupal, pagos y reemplazo del padrón |
| Pases gratuitos por empresa | `027_member_company_complimentary_passes_test.sql` | Cuota por RUC, grupo mixto, importe cero, reintentos, cancelación, transferencia y auditoría |
| Pagos por actividad | `028_activity_payments_workspace_test.sql`, `tests/unit/payment-workspace*.test.ts` | Conteos grupales/individuales, saldos separados, idempotencia, fechas operativas, historial, permisos, paginación y rutas compatibles |
| Filtros administrativos | `029_admin_dynamic_filters_test.sql`, `tests/unit/admin-dynamic-filters.test.ts` | Búsqueda literal y por nombre completo, perfiles, elegibilidad antes de paginar, conteos, permisos, URL y selección conservada |
| Exportaciones administrativas | `tests/unit/xlsx-export.test.ts`, pruebas de tablas de inscripción, sugerencias, grupos y comprobantes | Archivo Excel válido, identificadores conservados como texto, contenido de usuario inerte y una fila por solicitud cuando corresponde |
| SEO y rendimiento público | `tests/unit/seo.test.ts` | Metadata, JSON-LD, sesiones múltiples, slugs, búsquedas seguras y analítica sin PII |

Los archivos usan transacciones con `rollback`; no conservan fixtures en la base vinculada.

## Escenarios obligatorios

| Escenario | Recorrido | Evidencia | Estado previo al lanzamiento |
|---|---|---|---|
| A — actividad gratuita | crear → publicar → registrar → confirmar automático → asistencia → certificado → token | 002, 003, 004 y 005 | Ejecutar smoke controlado |
| B — actividad pagada | crear → publicar → preinscribir → confirmar → asistencia → certificado → token | 002, 003, 004 y 005 | Ejecutar smoke controlado |
| C — curso gratuito | publicar → registrar alumno → matricular → progreso → quiz → completar → certificado → valorar | 006 a 010 | Ejecutar smoke controlado |
| D — curso pagado | publicar → alta manual → contenido → progreso → completar → certificado → valorar | 007 a 010 | Ejecutar smoke controlado |

## Hito 15 — Eventos exclusivos para asociados e inscripción grupal

La implementación y las pruebas automatizadas del Hito 15 ya se ejecutaron en local y Supabase vinculado. Los casos integrales siguen **NO EJECUTADOS** hasta completar la revisión visual y accesible en 390/768/1440, un correo real desde el workflow activo de n8n y el recorrido administrativo con un archivo `.xlsx` real. Las pruebas SQL usan transacciones con `rollback` y no dejan datos de prueba.

| Caso | Recorrido y resultado exigido | Evidencia prevista | Estado |
|---|---|---|---|
| H15-01 — Evento no listado | publicar → desactivar «Mostrar en el portal» → abrir enlace directo; ausente de inicio, catálogo, búsqueda, sugerencias y sitemap; metadata `noindex` | SQL, unitarias SEO y smoke público | NO EJECUTADO |
| H15-02 — Padrón | previsualizar Excel válido e inválido → confirmar reemplazo; duplicados y errores no sustituyen datos; solo administrador importa | SQL, unitarias de archivo y prueba administrativa | NO EJECUTADO |
| H15-02A — Vista previa obsoleta | administrador A previsualiza → B reemplaza padrón → A intenta confirmar; rechazar lote/versión obsoletos sin alterar el padrón de B | SQL de concurrencia y prueba administrativa | NO EJECUTADO |
| H15-03 — RUC asociado | RUC activo muestra razón social y permite continuar; ausente o inactivo bloquea; cambio de padrón respeta solicitudes previas | SQL y formulario | NO EJECUTADO |
| H15-04 — Grupo atómico | titular y adicionales → detectar duplicado o cupos insuficientes; cero registros parciales; cada plaza válida tiene precio, cupo y asistencia propios | SQL de concurrencia y unitarias | NO EJECUTADO |
| H15-04A — Mismo RUC | crear dos solicitudes del mismo RUC para sumar asistentes; ambas aparecen en panel agrupadas por empresa; repetir persona activa en cualquiera se rechaza | SQL, panel y formulario | NO EJECUTADO |
| H15-04B — Nombre existente | completar grupo con DNI previo y nombres distintos → actualizar persona con auditoría y mantener snapshots históricos; un fallo del grupo no cambia el nombre | SQL transaccional y auditoría | NO EJECUTADO |
| H15-05 — Comprobante | boleta del titular u otra persona; factura al mismo u otro RUC con dirección; guardar solo datos para emisión externa, sin registrar comprobante emitido | SQL, formulario y panel | NO EJECUTADO |
| H15-05A — Evento gratuito | exclusivo gratuito → omitir elección de boleta/factura y confirmar todas las plazas; exclusivo pagado con tarifa de asociado cero no se publica | SQL, formulario y resultado | NO EJECUTADO |
| H15-06 — Pago parcial | grupo pagado pendiente → seleccionar parte del grupo → verificar importe y referencia → confirmar solo esas plazas → completar el resto después; rechazar selección repetida | SQL, panel y auditoría | NO EJECUTADO |
| H15-06A — Cupos y cancelación | solicitud impaga conserva cupos sin vencimiento; panel muestra antigüedad → cancelar manualmente solo plazas pendientes y liberar cupos; bloquear cancelación ordinaria de plaza pagada | SQL, panel y auditoría | NO EJECUTADO |
| H15-06B — Cobro por RUC | ver varias solicitudes del mismo RUC asociado con plazas, total, confirmado y pendiente; distinguir RUC de facturación distinto sin duplicar ingresos | Panel, consultas y CSV | NO EJECUTADO |
| H15-06C — Atajos antiguos | `register_activity` rechaza evento exclusivo y `confirm_registration` rechaza plaza grupal aunque se invoquen directamente | SQL de seguridad y regresión | NO EJECUTADO |
| H15-06D — Reintentos | repetir solicitud o pago con misma clave/datos devuelve resultado original sin plazas, pagos ni correos nuevos; clave reutilizada con datos distintos falla | SQL, unitarias y outbox | NO EJECUTADO |
| H15-07 — Comunicaciones | titular recibe un resumen; cada asistente recibe su confirmación individual; certificado opcional sigue separado; sin duplicados por reintentos | Unitarias, outbox y correo de prueba | NO EJECUTADO |
| H15-08 — Privacidad y accesibilidad | resultado grupal exige token; padrón no es enumerable; roles y RLS correctos; flujo usable con teclado y en móvil | SQL de seguridad y revisión 390/768/1440 | NO EJECUTADO |
| H15-09 — Coordinación del pago | resultado pagado muestra código e importe y abre WhatsApp del contacto del evento sin DNI, RUC ni asistentes en el mensaje; resultado gratuito no pide coordinar pago | Unitarias, UI y smoke móvil | NO EJECUTADO |

## Hito 16 — Pases gratuitos por empresa asociada

El Hito 16 está implementado en el repositorio y la migración `202609250003` se aplicó a la base Supabase vinculada el **25/09/2026**. La revisión posterior de migraciones quedó al día. Sobre base `daefbd4` más cambios locales sin commit, pasaron las pruebas SQL transaccionales 025 (34 casos), 026 (9 casos) y 027 (30 casos), las 125 pruebas unitarias, `yarn lint`, `yarn typecheck` y `yarn build`. Los casos integrales permanecen **NO EJECUTADOS** hasta revisar el flujo visual/accesible y actualizar y probar el workflow activo de n8n. Ninguna evidencia del Hito 15 se atribuye al Hito 16.

| Caso | Recorrido y resultado exigido | Evidencia prevista | Estado |
|---|---|---|---|
| H16-01 — Configuración | exclusivo pagado admite entero 0, 1 o mayor por RUC; gratuito o no exclusivo guarda 0; errores junto al campo y ayuda comprensible | Formulario, servidor y SQL | NO EJECUTADO |
| H16-02 — Edición segura | antes de inscripciones se puede ajustar; tras la primera solo aumentar; reducción o cambio de exclusividad/gratuidad incompatible se rechaza sin alterar inscripciones | SQL y formulario administrativo | NO EJECUTADO |
| H16-03 — Solicitudes del mismo RUC | primera solicitud usa hasta la cuota disponible; solicitud posterior del mismo RUC recibe solo el remanente y no bloquea nuevas personas; otro RUC tiene cuota propia | SQL y formulario grupal | NO EJECUTADO |
| H16-04 — Asignación y cupos | asistentes reciben pases por orden de ingreso; los demás tienen precio de asociado; cada persona ocupa cupo; duplicados y último cupo mantienen atomicidad | SQL, unitarias y smoke | NO EJECUTADO |
| H16-05 — Concurrencia y reintentos | dos solicitudes simultáneas no superan la cuota; repetir envío idéntico devuelve el resultado previo sin pases, plazas ni correos nuevos | SQL concurrente, unitarias y outbox | NO EJECUTADO |
| H16-06 — Vista previa obsoleta | otra solicitud consume pases antes del envío; el sistema conserva datos, recalcula el total y exige aceptación expresa antes de registrar | Formulario, SQL y smoke | NO EJECUTADO |
| H16-07 — Total cero y comprobante | evento pagado con solicitud íntegramente cubierta confirma plazas y omite boleta/factura y WhatsApp; evento totalmente gratuito conserva su flujo anterior | SQL, UI y resultado | NO EJECUTADO |
| H16-08 — Grupo mixto y pago | pases se confirman al enviar; plazas de precio positivo permanecen pendientes; se pide comprobante solo por importe a cobrar y el pago parcial confirma solo plazas seleccionadas con costo | SQL, panel y resultado | NO EJECUTADO |
| H16-09 — Cancelación y transferencia | cancelar no repone cuota; personal transfiere el mismo pase a inscripción activa impaga del mismo RUC y evento, con motivo y auditoría; rechazar pago previo, asistencia, otro RUC, doble operación y rol indebido | SQL, RLS, panel y auditoría | NO EJECUTADO |
| H16-10 — Historial y administración | cambiar precio o padrón no recalcula solicitudes previas; detalle por RUC muestra pases utilizados/disponibles y estados; CSV no cuenta cortesías como ingreso | SQL, panel y CSV | NO EJECUTADO |
| H16-11 — Comunicaciones y certificados | confirmación inmediata solo a beneficiarios; pagados confirmados tras validar; titular recibe resumen único; cancelación/transferencia notifican; certificado opcional mantiene cobro separado | Outbox, plantillas, n8n y smoke | NO EJECUTADO |
| H16-12 — Privacidad y accesibilidad | visitante no enumera padrón ni beneficiarios; formulario y panel funcionan con teclado y lector de pantalla, sin desbordar 390 × 844, 768 × 1024 y 1440 × 900 | SQL de seguridad y revisión visual/accesible | NO EJECUTADO |

Para cambiar un caso a **APROBADO** faltan las comprobaciones específicas de interfaz, concurrencia real, correos desde el workflow activo y vistas accesibles en 390, 768 y 1440 px que correspondan a ese caso.

## Hito 17 — Usuarios internos y actividades a cargo

Implementación en el repositorio, pendiente de aplicar las migraciones en el proyecto vinculado y probar el panel autenticado. Los escenarios operativos requieren al menos un `administrator` activo y dos responsables con contactos diferenciados. La evidencia automatizada local se documenta debajo de la tabla.

| Caso | Recorrido y resultado exigido | Evidencia prevista | Estado |
|---|---|---|---|
| H17-01 — Alta interna | administrador crea usuario con documento, identidad, correo, celular, cargo, rol y contraseña confirmada; la cuenta Auth y la identidad institucional quedan vinculadas sin convertir estudiantes | Formulario, Auth y SQL | NO EJECUTADO |
| H17-02 — Alta parcial y duplicados | fallo después de crear Auth no deja acceso parcial; intentar limpiar la cuenta nueva y, si falla, recuperación explícita sin permisos; cuenta interna activa dirige a su ficha, interna desactivada ofrece reactivación y `student` activa o desactivada se rechaza sin duplicar personas ni cuentas | SQL, unitarias e integración Auth | NO EJECUTADO |
| H17-03 — Contraseñas | solo el administrador completo crea o restablece contraseñas desde Usuarios; no puede consultar la anterior ni aparecen secretos en correo, URL, logs o auditoría; se comunica el límite propio de Supabase Auth | Formulario, integración Auth y revisión de logs | NO EJECUTADO |
| H17-04 — Roles y último administrador | alternar únicamente `administrator`/`operator` con auditoría; bloquear autorreducción, autodesactivación y pérdida concurrente del último administrador completo | SQL concurrente, acciones y panel | NO EJECUTADO |
| H17-05 — Contactos | crear o vincular inicialmente contacto público a una cuenta; un contacto no puede tener dos responsables y una cuenta puede tener varios; un contacto utilizado conserva su cuenta incluso desactivada y su vínculo no se sustituye ni elimina; vínculo privado no aparece en datos públicos | SQL, panel, RLS y consulta pública | NO EJECUTADO |
| H17-06 — Vinculación automática | correo exacto y único vincula contacto existente; falta de correo, ambigüedad o vínculo previo no asignan acceso por nombre, teléfono ni coincidencia aproximada | SQL de migración y panel de revisión | NO EJECUTADO |
| H17-07 — Actividad propia | responsable crea evento y capacitación usando solo sus contactos y gestiona edición, publicación, inscripción, pagos, asistencia y certificados; otro responsable no los ve | SQL, unitarias y recorrido administrativo | NO EJECUTADO |
| H17-08 — Catálogos acotados | responsable crea lugar, expositor y categoría desde formulario propio, pero no edita, desactiva ni borra catálogos globales ni entra a su módulo | SQL, formulario y rutas directas | NO EJECUTADO |
| H17-09 — Reasignación | dos actividades usan un mismo contacto; administrador elige otro contacto en una sola, nuevo usuario obtiene acceso y anterior lo pierde solo en ella; la otra conserva responsable, vínculo e histórico; `operator` no puede cambiar contacto desde formulario ni RPC | SQL, auditoría y dos sesiones | NO EJECUTADO |
| H17-10 — Desactivación | reasignar únicamente actividades vigentes de la cuenta afectada antes de desactivarla; excluir eliminadas, archivadas, canceladas y finalizadas; actividades ajenas sin vínculo no bloquean; históricas conservan atribución y cuenta inactiva pierde acceso con sesión aún abierta | SQL, panel y dos sesiones | NO EJECUTADO |
| H17-11 — Acceso indirecto | modificar IDs en URL, Route Handler, RPC, vistas o enlaces guardados no revela ni modifica actividades, personas, grupos, cobros o certificados ajenos | SQL/RLS y pruebas HTTP con dos roles | NO EJECUTADO |
| H17-12 — Listados y Excel | menús, contadores, búsqueda, filtros, paginación, sugerencias y exportaciones reflejan solo actividades autorizadas; no filtran únicamente la página descargada | SQL, unitarias y descargas reales | NO EJECUTADO |
| H17-13 — Storage y servicio | carga temporal y archivo definitivo no pueden moverse, sobrescribirse o borrarse desde otra cuenta; acciones humanas con `service_role` verifican actor y actividad; procesos automáticos autentican su identidad de servicio y conservan sus privilegios necesarios sin sesión humana | Políticas Storage, rutas y pruebas de abuso | NO EJECUTADO |
| H17-14 — Módulos excluidos y regresión | responsable no accede a Cursos, Directorio global, Usuarios, Notificaciones globales ni plantillas; administrador conserva todo; público, Campus y Hitos 15/16 mantienen su comportamiento | SQL, rutas y regresión integral | NO EJECUTADO |
| H17-15 — Calidad y despliegue | teclado, foco, contraste y vistas 390×844, 768×1024 y 1440×900; unitarias y SQL, lint, typecheck, build, dry-run, migración sin seeds y tipos regenerados | Evidencia fechada de pruebas, CLI y revisión accesible | NO EJECUTADO |
| H17-16 — Responsable sin contacto | alta, activación y cambio de administrador completo a `operator` se permiten sin contacto; mostrar explicación y bloquear creación y gestión de actividades hasta vincular uno activo | SQL, acciones y panel | NO EJECUTADO |
| H17-17 — Reactivación sin duplicados | alta detecta cuenta interna desactivada y ofrece reactivarla con revisión de rol y restablecimiento de contraseña; conservar identificadores, contactos, histórico y auditoría; reintento no crea otra cuenta ni recupera actividades ya reasignadas | SQL, integración Auth y panel | NO EJECUTADO |
| H17-18 — Ficha personal compartida | misma persona inscrita en actividades de responsables diferentes; cada uno consulta únicamente su contexto y ninguno corrige la ficha común por panel, RPC ni escritura directa; administrador corrige con auditoría y conserva snapshots | SQL/RLS, acciones y dos sesiones | NO EJECUTADO |
| H17-19 — Definición de vigente | incluir borrador con fecha pasada, actividad sin sesiones no eliminadas y publicada próxima/en curso hasta el fin de la última sesión; probar varias sesiones, fin exacto, no listada y fin ausente con medianoche del día siguiente en Lima; servidor y PostgreSQL coinciden | SQL de fechas, unitarias y panel | NO EJECUTADO |
| H17-20 — Histórico con pendientes | actividad terminada con cobros o tanda de certificados pendiente no impide desactivar su responsable ni exige reasignarse; mantener contacto y vínculo históricos; administrador completo puede finalizar su gestión | SQL, pagos, certificados y panel | NO EJECUTADO |
| H17-21 — Cuenta, identidad y contacto habilitados | contacto sin vínculo, inactivo o eliminado, cuenta inactiva o eliminada e identidad eliminada no conceden acceso a `operator`; aplicar el mismo criterio en interfaz, servidor, consultas y PostgreSQL sin bloquear al administrador completo habilitado | SQL/RLS, acciones y rutas directas | NO EJECUTADO |

Pruebas locales del 01/12/2026. La suite 049 verificó 42 aserciones de autorización, asignación, reactivación, contactos, auditoría y rutas de archivos en PostgreSQL embebido con esquemas de Auth y Storage de prueba. Las regresiones 011, 016, 022, 025, 027 (pases), 030, 040, 043, 044, 045, 046, 047 y 048 sumaron 448 aserciones. Pasaron 294 pruebas unitarias, dos pruebas de integración de imágenes, `yarn lint` y `yarn typecheck`. Quedan pendientes el recorrido autenticado con Supabase Auth real, la prueba visual a 390/768/1440 px y la verificación de concurrencia con sesiones independientes.

La compilación de producción completó las 62 páginas con `yarn build --webpack` usando respuestas de prueba para Google Fonts y para las lecturas públicas de Supabase durante el prerender. La compilación con servicios reales no se verificó por restricciones de red del entorno.

Base vinculada (01/12/2026): el dry-run mostró solo `202612010001` y `202612010002`. El inventario previo confirmó un administrador completo activo, ningún responsable activo y cuatro contactos activos sin coincidencia única. Se aplicaron ambas migraciones sin seeds; el dry-run posterior confirmó que la base no tiene migraciones pendientes. Los tipos se regeneraron desde el esquema vinculado. No se publicó el frontend, no se crearon cuentas y no se cambiaron contraseñas.

Corrección de auditoría (02/12/2026): la suite 050 añade 17 comprobaciones de pertenencia del archivo, emisión y descarga, protección contra sobrescritura y borrado, y limpieza de intentos no asociados. Pasaron 363 aserciones en PostgreSQL embebido con Auth y Storage de prueba, 294 unitarias (incluida la paridad de n8n), lint, typecheck y build normal. Se aplicó `202612020001_protect_certificate_pdfs.sql` a la base vinculada, sin seeds; el dry-run posterior no encontró migraciones pendientes. Una consulta de solo lectura confirmó la validación y las dos políticas de Storage instaladas, y que los 296 certificados visibles siguen resolviendo su PDF por el mismo token público, sin cambiar el requisito de acceso. Quedan pendientes publicar el código que carga sin sobrescritura y la aceptación autenticada de Storage.

## Participación — Pagos por actividad (28/09/2026)

Base de trabajo `38b2198` más cambios locales sin commit. Aplicadas las migraciones `202609280001`, `202609280002` y `202609280003` a Supabase vinculada, con dry-run previo, sin seeds y tipos regenerados. Pasaron 51 casos SQL nuevos (028) y las regresiones 004 (58), 005 (73), 017 (7), 018 (18), 022 (39), 023 (34), 025 (34), 026 (9) y 027 (30). Se actualizaron las fixtures de pago individual para utilizar la nueva operación con referencia; el caso de auditoría de 027 ahora se limita a la actividad de prueba. No se atribuyen estos resultados a las pruebas integrales pendientes.

| Caso | Evidencia real / pendiente | Estado |
|---|---|---|
| P-01 Conteo sin lista vacía | 028: solicitudes grupales e individuales en la misma actividad; una fila por solicitud y cortesías excluidas | APROBADO (SQL) |
| P-02 Pagos individuales | 028: importe exacto, referencia, auditoría, responsable, segunda operación bloqueada e idempotencia | APROBADO (SQL) |
| P-03 Pagos grupales y pases | 025, 027, 028: selección parcial por plazas completas; cortesías separadas y sin cobro; padrón y transferencias conservados | APROBADO (SQL) |
| P-04 Certificados separados | 023 y 028: saldo separado, participación confirmada, reversión y bloqueo después de emisión | APROBADO (SQL) |
| P-05 Fechas operativas | 028: evento en curso, varias sesiones, fin exacto, sesión sin fin en Lima, sin fechas y finalización; fechas originales conservadas | APROBADO (SQL) |
| P-06 Escala y búsqueda | 028: tres actividades con más de 100 solicitudes, página final, búsqueda de documento y agregación de más de 1.000 actividades | APROBADO (SQL) |
| P-07 Historial y exclusiones | 028 y 018: confirmaciones antiguas sin pagos ficticios; historial mixto operable; exclusión de eliminados, cancelados y archivados | APROBADO (SQL) |
| P-08 Navegación y operación visual | Pestañas, filtros, detalle inline, conservación de páginas, CSV y rutas antiguas, con sesión administrativa real | NO EJECUTADO |
| P-09 Accesibilidad y responsive | Teclado, foco, lector de pantalla y revisión visual 390×844, 768×1024, 1440×900 | NO EJECUTADO |
| P-10 Concurrencia real | Dos operadores intentando confirmar la misma plaza al mismo tiempo | NO EJECUTADO |
| P-11 Correo real | Entrega desde el workflow activo, sin duplicados por reintento; SQL solo verifica outbox | NO EJECUTADO |

El navegador local está en el login administrativo: la revisión autenticada necesita que el usuario inicie sesión. No se extrajeron credenciales ni se omitió la autenticación para probar la interfaz. Pasaron 138 pruebas unitarias (incluye render estático de las pestañas, listas y filtros), `yarn lint`, `yarn typecheck` y `yarn build`. La compilación necesitó acceso de red para las fuentes existentes de Google Fonts. El dry-run final confirmó la base vinculada al día, sin migraciones ni seeds pendientes.

## Concurrencia e idempotencia (protecciones)

| Riesgo | Protección implementada | Prueba |
|---|---|---|
| Último cupo | bloqueo de la fila de actividad antes de contar | 003 |
| Inscripción duplicada | índice único parcial y bloqueo transaccional | 003 |
| Matrícula gratuita duplicada | advisory lock e índice único parcial | 007 |
| Progreso concurrente/regresivo | índice único, bloqueo de fila y trigger de incremento | 008 |
| Doble envío de quiz | numeración bajo bloqueo y respuestas ligadas al intento | 009 |
| Certificado duplicado | índices únicos parciales por inscripción/matrícula | 005 y 010 |
| Regeneración concurrente | bloqueo de fila y comparación de la ruta previa | 016 |
| Solicitud duplicada de certificado | token opaco, bloqueo de inscripción y unicidad del outbox | 020 |
| Interés de certificado durante la inscripción | registro atómico, auditoría y aviso interno único | 021 |
| Finalización repetida | `check_course_completion` idempotente | 010 |
| Acceso virtual expuesto | tabla privada, RLS y consultas públicas explícitas | 022 |
| Recordatorio virtual duplicado | identidad única por inscripción y sesión | 022 |

## Acceso virtual y recordatorios

| Caso | Validación | Evidencia |
|---|---|---|
| VA-DB-01 | Anónimos y estudiantes no pueden consultar enlaces ni identidades de recordatorio | 022 |
| VA-DB-02 | Cada inscripción confirmada programa exactamente un recordatorio por sesión futura | 022 |
| VA-MAIL-01 | Registro gratuito confirmado recibe acceso; preinscripción pagada no lo recibe | Unitarias + smoke |
| VA-MAIL-02 | Confirmación pagada e híbrida incluye acceso, sede y acciones de certificado independientes | Unitarias + smoke |
| VA-PUBLIC-01 | Código sin token o inscripción pendiente no revela el enlace virtual | 022 |
| VA-CRON-01 | El scheduler reclama vencidos y recupera trabajos atascados por más de 15 minutos | 022 + smoke |

Antes del lanzamiento se repite la suite vinculada y un recorrido UI con dos envíos simultáneos controlados. Las restricciones de base de datos son la barrera definitiva aunque dos instancias de Vercel procesen la misma acción.

## Matriz visual y de navegador

Probar portada, catálogos, detalle, inscripción, login, panel, reproductor y quiz en:

- móvil: 390 × 844;
- tableta: 768 × 1024;
- escritorio: 1440 × 900;
- Chromium estable y WebKit/Safari estable;
- navegación solo con teclado, foco visible, etiquetas de formulario y contraste básico.

Las tablas administrativas pueden usar desplazamiento horizontal en móvil; los flujos públicos y del Campus no deben requerirlo.

## Registro de ejecución

| Fecha | Commit | Ambiente | Suite | Resultado | Incidencias |
|---|---|---|---|---|---|
| 2026-08-24 | Por versionar | Supabase vinculado | Hitos 1–11, 539 aserciones | APROBADO | Ninguna crítica |
| 2026-08-24 | Por versionar | Local/Next producción | Lint, TypeScript y build de 38 páginas | APROBADO | El primer build aislado fue bloqueado por el sandbox; la ejecución normal finalizó correctamente |
| 2026-08-24 | Por versionar | Local/Chromium | Móvil 390, tableta 768 y escritorio 1440 | APROBADO | Sin desbordamiento horizontal en recorridos públicos |
| 2026-08-24 | Por versionar | Local/HTTP | Portada, catálogos, auth, 404, redirects, health y cabeceras | APROBADO | `yarn smoke:production http://localhost:3000` |
| 2026-08-24 | Por versionar | PDF A4 | Actividad y curso virtual con nombre/título extensos | APROBADO | Curso sin fecha; contenido dentro de zona segura |
| Pendiente | Por versionar | Supabase vinculado | Migración/prueba 012 | BLOQUEADO | Requiere sesión vigente de Supabase CLI |
| Pendiente | Por versionar | Vercel producción | Smoke HTTP y cuatro escenarios | NO EJECUTADO | Requiere proyecto, dominio y variables productivas |
| 2026-09-09 | Por versionar | Local/Next 16.2.10 | Hito 13: 47 unitarias, lint, TypeScript y build | APROBADO | Validación de producción, Rich Results, Lighthouse posterior y navegadores aún pendientes |
| 2026-09-11 | Por versionar | Local/Next 16.2.10 | Ampliación Hito 14: 81 unitarias, lint, TypeScript y build | APROBADO | Sin incidencias locales |
| 2026-09-11 | Por versionar | Supabase vinculado | Migración 202609110002; pruebas SQL 020 y 023, 78 aserciones | APROBADO | Migración aplicada; pruebas transaccionales finalizadas con `rollback` |
| 2026-09-24 | Por versionar | Supabase vinculado | Hito 15: migraciones 202609240001–005, SQL 025–026 (43 aserciones) y suite SQL previa 001–024 | APROBADO | `supabase db push --linked`; pruebas transaccionales con `rollback`, sin seeds |
| 2026-09-24 | Por versionar | Local/Next 16.2.10 | Hito 15: 105 unitarias, lint, TypeScript, build y smoke HTTP (`/api/health`, `/eventos`, protección de `/admin/asociados`) | APROBADO | Pendientes: validación visual y accesible, recorrido administrativo real y workflow activo de n8n |

## Búsquedas automáticas administrativas — 28/09/2026

Implementación y alcance: [Búsquedas administrativas](../integraciones/busquedas-administrativas.md). No se modifica el header, el buscador público ni las reglas comerciales.

| Caso | Verificación | Estado | Evidencia |
|---|---|---|---|
| BA-01 | Utilidades de debounce de 350 ms, URL, páginas independientes, parsers y búsqueda literal | APROBADO | Suite de 150 unitarias; la prueba de debounce comprueba su configuración, no sustituye la medición temporal en navegador |
| BA-02 | RPC filtrada: perfiles/datos contextuales, permisos, sin comodines, Listos/Emitidos/Revocados, pago opcional, conteo de segunda página y límites | APROBADO | SQL 029, 28 aserciones, `finish(true)` y rollback en Supabase vinculado |
| BA-03 | Regresión de participación, pago de certificado y perfiles | APROBADO | SQL 028 (51 aserciones), 023 (34) y 024 (22); las dos últimas repetidas con finalización estricta en copias temporales; rollback |
| BA-04 | Migraciones revisadas/aplicadas sin seeds; tipos regenerados | APROBADO | 202609280004 y 202609280005; dry-run final `upToDate: true`, sin migraciones ni seeds pendientes |
| BA-05 | Lint, typecheck y build | APROBADO | Yarn, Next 16.2.10; build con acceso a las fuentes existentes Google Fonts |
| BA-06 | Texto + selector sin perder valores, Enter, limpieza y mensaje actualizado | APROBADO | Sesión administrativa local: Participación, «Prueba» + periodo Todas, una coincidencia, limpieza a Próximas y en curso; foco/texto conservados |
| BA-07 | Listado real de inscripciones sobre vista nueva y filtros iniciales de asistencia | APROBADO | Sesión local autenticada; tres inscripciones y una confirmada en Asistencia; sin mutaciones |
| BA-08 | Seleccionado oculto conserva selección y nota | APROBADO | Selección de una persona en Asistencia, nota temporal y búsqueda sin resultados: 1 seleccionado, 0 visibles, 1 fuera de la vista; nota conservada. No se guardó asistencia |
| BA-09 | Confirmación de operación masiva con seleccionados ocultos | BLOQUEADO | El navegador de automatización quedó bloqueado al abrir el diálogo. Se pidió pulsar Cancelar; no se confirmó ni guardó la operación |
| BA-10 | Escritura rápida, medición exacta del debounce, consultas lentas, errores y respuestas fuera de orden | NO EJECUTADO | Pendiente de prueba integral de red; no basta la cobertura de utilidades ni el manejo de navegación de Next |
| BA-11 | Atrás/adelante y enlaces guardados de todos los módulos | NO EJECUTADO | Parsers y compatibilidad cubiertos en unitarias; recorrido integral pendiente |
| BA-12 | Nuevos filtros y exportación real fuera de primera página en todos los módulos | NO EJECUTADO | Criterios compartidos comprobados en unitarias; falta revisión integral con volumen real en el formato Excel actual |
| BA-13 | Selección/páginas de certificados, emisión parcial, límite, permisos y elegibilidad cambiada durante una operación | NO EJECUTADO | Revalidación implementada; no se emitieron certificados ni se enviaron correos reales para esta prueba |
| BA-14 | Pagos abiertos conservan borradores al filtrar, ambas páginas y certificados separados | NO EJECUTADO | URL y separación cubiertas en unitarias; comprobación integral pendiente |
| BA-15 | Vistas 390×844, 768×1024 y 1440×900; lectores de pantalla y teclado completo | NO EJECUTADO | Recorrido parcial por teclado realizado, pero no se aprueba el conjunto de tamaños/accesibilidad sin completarlo |

No hay despliegue del frontend productivo asociado a este registro. Las migraciones sí están aplicadas en la base vinculada. Las pruebas SQL no dejan fixtures, pagos, notificaciones ni semillas.

### Compactación de buscadores — 28/09/2026

| Caso | Verificación | Estado | Evidencia |
|---|---|---|---|
| BA-16 | Contenedor compartido, barra única, controles secundarios conservados al cerrar y apertura inicial de filtros activos | APROBADO | 152 pruebas unitarias, lint, typecheck y build; sin cambios de base de datos, header o buscadores públicos |
| BA-17 | Inscripciones: despliegue por Enter, aplicar perfil profesional, cerrar conservando el valor y limpiar; ajustes en 390×844, 768×1024 y 1440×900 | APROBADO | Sesión local autenticada; controles de 44 px, sin desbordamiento del formulario. Buscador cerrado sin filtros activos: 122 px en escritorio; tableta: 174 px. No se guardaron operaciones |
| BA-18 | Participación y Pagos: filtros juntos sin confundir participación y certificados | APROBADO | Revisión visual local a 1440×900; buscadores de 122 px y 142 px respectivamente, sin desbordamiento del formulario |
| BA-19 | Recorrido visual completo de todos los módulos, lectores de pantalla y prueba móvil de cada variante | NO EJECUTADO | Layout compartido comprobado; no se considera realizada una auditoría completa a partir de las pantallas anteriores. BA-15 conserva su estado |

## Datos para comprobantes — 28/09/2026

Alcance y activación: [Datos para comprobantes de participación](../integraciones/comprobantes-participacion.md). Preparación para emisión externa dentro de Pagos; sin emisión de comprobantes, acciones monetarias adicionales ni cambios al header.

| Caso | Verificación | Estado | Evidencia |
|---|---|---|---|
| CP-01 | Boleta/factura, documentos, dirección, destinatario distinto, CE, estudiante, copia explícita y limpieza de campos inactivos | APROBADO | Suite de 164 unitarias; 12 pruebas nuevas de esquema, utilidades y componentes de comprobantes |
| CP-02 | Persistencia transaccional, rechazo de inscripciones pagadas sin datos con obligatoriedad activa, privacidad e históricos sin relleno | APROBADO | SQL 030: 62 aserciones, `finish(true)` y rollback en Supabase vinculado; activación ensayada solo dentro de la transacción |
| CP-03 | Una fila por solicitud, cortesías, pagos parciales/completos, cancelaciones, 20 empresas por página y 20 solicitudes desplegadas | APROBADO | Fixtures SQL 030: 22 empresas y 22 solicitudes de una empresa; conteos y segundas páginas verificados antes del rollback |
| CP-04 | Corrección de datos existentes con motivo, auditoría anterior/nueva y permisos; rechazo de carga administrativa de datos faltantes | APROBADO | SQL 030; controles de RLS, RPC central y guardas del editor grupal anterior |
| CP-05 | CSV seguro, importes no multiplicados y filtros compartidos | APROBADO | Unitarias de fórmulas e importes; descarga real local: CSV completo con dos solicitudes y CSV filtrado por Factura con una, además de encabezados |
| CP-06 | Regresión de pagos y pases gratuitos | APROBADO | SQL 028: 51 aserciones; SQL 027: 30 aserciones. Con SQL 030 suman 143; pruebas transaccionales con rollback |
| CP-07 | Migraciones revisadas/aplicadas sin seeds y tipos regenerados | APROBADO | 202609280006 y 202609280007; dry-run final `upToDate: true`, sin migraciones ni seeds pendientes |
| CP-08 | Lint, typecheck y build | APROBADO | Yarn y Next 16.2.10; build posterior a todos los cambios de código |
| CP-09 | Navegación agrupada, separación de RUC asociado/facturación, filtros automáticos y conservación de borradores | APROBADO | Sesión local autenticada: una empresa, dos solicitudes independientes; alternar boleta/factura conserva valores; búsqueda sin coincidencias conserva detalle y motivo; limpieza restaura resultados. Sin guardar correcciones |
| CP-10 | Copia accesible, teclado en selector y primer error inválido | APROBADO | Mensaje «Datos copiados»; cambio de opción mediante Espacio; motivo vacío muestra error y enfoca su campo sin enviar corrección. Contenido de copia verificado en unitarias, no mediante lectura del portapapeles |
| CP-11 | Vista agrupada, filtros y editor a 390×844, 768×1024 y 1440×900 | APROBADO | Revisión visual y dimensiones DOM locales: formulario sin desbordamiento del viewport; controles de aproximadamente 44 px y tablas con desplazamiento propio |
| CP-12 | Recorrido público integral de inscripción individual pagada en evento abierto y capacitación | NO EJECUTADO | No había una actividad publicada pagada individual apropiada; no se crearon actividades ni inscripciones reales para la prueba. Esquemas y reglas SQL sí comprobados |
| CP-13 | Corrección persistida mediante navegador y recorrido administrativo integral en producción | NO EJECUTADO | Las mutaciones se probaron en SQL con rollback; no se modificaron destinatarios ni pagos reales desde la sesión de navegador |
| CP-14 | Auditoría completa de lectores de pantalla, teclado y navegadores móviles | NO EJECUTADO | Las comprobaciones parciales de CP-10 y CP-11 no sustituyen una auditoría integral |
| CP-15 | Frontend productivo y activación global de obligatoriedad | NO EJECUTADO | Pendiente publicar el formulario actualizado y ejecutar después `supabase/rollouts/enable_registration_billing.sql`; la ventana de compatibilidad sigue abierta |

No se enviaron correos ni se registraron pagos durante estas pruebas. Las migraciones están aplicadas, pero el nuevo frontend no se ha desplegado a producción. La obligatoriedad global permanece pendiente deliberadamente para no romper el formulario actualmente publicado. Los resultados anteriores de otros hitos y módulos no se modifican.

## Indicadores de pagos pendientes — 29/09/2026

| Caso | Verificación | Estado | Evidencia |
|---|---|---|---|
| IP-01 | Contraste solo con pendientes, conteos individuales/grupales conservados, certificados separados, singular y destino contextual | APROBADO | Tres pruebas nuevas de render dentro de 167 unitarias; sin cambios en consultas, header o base de datos |
| IP-02 | Diseño de los avisos de participación y certificado, y contadores en cero | APROBADO | Sesión local autenticada en Chrome: evento con 2 solicitudes/2 plazas pendientes; capacitación con 0/0 y 6 certificados pendientes; revisión visual a 1440×900 y ajuste móvil a 390×844 sin desbordamiento de los avisos |
| IP-03 | Lint, typecheck y build | APROBADO | Yarn y Next 16.2.10; sin migraciones necesarias |
| IP-04 | Auditoría integral de lectores de pantalla y todos los tamaños/navegadores | NO EJECUTADO | Icono decorativo y foco visible implementados; las pruebas visuales y estáticas no equivalen a una auditoría integral |

### Importe automático al validar participación — 29/09/2026

| Caso | Verificación | Estado | Evidencia |
|---|---|---|---|
| IA-01 | Total por selección, exclusión de plazas no elegibles, suma en céntimos y ausencia del campo editable en ambos formularios | APROBADO | Cuatro pruebas nuevas dentro de 171 unitarias: cambios de selección, IDs duplicados/desconocidos, cortesías, canceladas/confirmadas y decimales; comprobación estática del envío del total y conservación de referencia, nota, diálogo e idempotencia |
| IA-02 | Formulario grupal real calcula importe sin digitación | APROBADO | Chrome local autenticado: seleccionar una plaza actualiza S/ 0.00 a S/ 300.00; desmarcar vuelve a cero y deshabilita confirmar. Referencia y nota visibles; no se confirmó ni registró un pago |
| IA-03 | Lint, typecheck y build | APROBADO | Yarn y Next 16.2.10; RPC y reglas SQL sin cambios, sin migración necesaria |
| IA-04 | Recorrido individual y envío real de pago desde navegador | NO EJECUTADO | Cambio individual cubierto estáticamente; no se crearon inscripciones ni cobros reales para la prueba |
| IA-05 | Detalle de pago sin datos de facturación duplicados; RUC asociado debajo del nombre y botón contextual | APROBADO | Prueba estática añadida dentro de 172 unitarias; Chrome local: el botón abre «Datos para comprobantes» con CCI-GR-000038, la misma solicitud. No se guardaron correcciones ni pagos; lint, typecheck y build posteriores correctos |

### Detalle de pago en popup — 29/09/2026

| Caso | Verificación | Estado | Evidencia |
|---|---|---|---|
| PP-01 | Diálogo modal compartido para el detalle individual y grupal, con cierre contextual y controles accesibles | APROBADO | Dos pruebas de render y estructura añadidas; 174 unitarias, lint, typecheck y build correctos. No se modifican RPC ni reglas de pago |
| PP-02 | Apertura grupal, foco inicial, fondo bloqueado, Escape y regreso al listado con filtros y foco restaurados | APROBADO | Chrome local autenticado con CCI-GR-000040: diálogo nativo modal, foco inicial en «Cerrar detalle», búsqueda AGRICOLA y tipo grupal conservados; Escape elimina `solicitud`, restaura el scroll del documento y el foco del enlace original |
| PP-03 | Popup adaptable y contenido desplazable sin perder el cierre | APROBADO | Revisión visual en escritorio y 390×844: popup de 358×812, contenido con scroll propio y encabezado visible al desplazar. Comprobación a 768×1024: 736×948; cierre mediante botón probado. No se validaron pagos reales |
| PP-04 | Recorrido individual real, lectores de pantalla, navegación atrás/adelante y todos los navegadores | NO EJECUTADO | El mismo wrapper cubre ambos tipos; las pruebas estructurales y el recorrido grupal no sustituyen una auditoría integral |

### Carga independiente del popup de pago — 29/09/2026

| Caso | Verificación | Estado | Evidencia |
|---|---|---|---|
| PC-01 | Apertura/cierre locales, consulta mínima, carga, errores, contrato, filtros y cancelación | APROBADO | Ocho pruebas añadidas; URL contextual, enlace accesible, payload sin campos extra, endpoint/signal/no-store, errores 403/404 y respuesta ajena, aislamiento de cargas, permisos/contexto, actualización solo tras éxito. La suite final incluye 183 unitarias, incluida PC-06; lint, typecheck y build correctos |
| PC-02 | Apertura sin esperar Supabase, carga grupal e importe por plaza | APROBADO | Chrome local autenticado: primer snapshot de CCI-GR-000040 muestra «Cargando detalle…», cierre enfocado y fondo modal a ~525 ms desde el clic, incluyendo automatización. Luego aparecen los datos y seleccionar una plaza actualiza S/ 0.00 a S/ 300.00; no se registró ningún pago. No es una medición productiva ni del tiempo total del backend |
| PC-03 | Escape, atrás/adelante y cierre durante la carga, sin perder filtros | APROBADO | Chrome local: Escape conserva `estado=pending`, `tipo=group`, `q=AGRICOLA` y restaura foco. CCI-GR-000038 se cierra con atrás mientras carga y vuelve a abrirse con adelante; posteriormente muestra únicamente la plaza pagada elegible, no el pase gratuito |
| PC-04 | Presentación móvil tras la carga independiente | APROBADO | Chrome 390×844: diálogo modal de 358 px de ancho, encabezado/cierre visibles y contenido desplazable; sin desbordamiento horizontal del popup |
| PC-05 | Historial pagado e individual real, permisos con otras sesiones, fallos de red reales, lectores de pantalla y medición productiva | NO EJECUTADO | Contrato, ramas individuales, permisos y fallos cubiertos por pruebas estáticas/unitarias; no se crearon cobros ni se cambiaron sesiones. No hay migración ni despliegue productivo en este cambio |
| PC-06 | Texto de carga centrado con spinner discreto | APROBADO | Prueba de render del estado de carga: centrado, etiqueta accesible, spinner y movimiento reducido. Chrome 390×844: revisión visual del estado «Cargando detalle…» centrado con el indicador circular, sin bloquear el cierre |

### Popup optimizado de datos para comprobantes — 29/09/2026

| Caso | Verificación | Estado | Evidencia |
|---|---|---|---|
| DC-01 | Contrato mínimo, endpoint independiente, errores, contexto, acción accesible y reutilización del diálogo/carga | APROBADO | Ocho pruebas nuevas: contrato sin datos extra, históricos/gratuidad, no-store/signal, respuesta ajena, 403/404, botón «Ver datos», título propio, ausencia de consulta de detalle en el listado, permisos y corrección con motivo. Hook compartido conserva cancelación y aislamiento de respuestas comprobados en PC-01 |
| DC-02 | Apertura inmediata y carga centrada antes de obtener los datos | APROBADO | Chrome local autenticado: primer snapshot de CCI-GR-000038 y CCI-GR-000040 muestra «Cargando detalle…» con el cierre enfocado; revisión visual del spinner centrado a 390×844. No se midió latencia productiva |
| DC-03 | Datos de factura/boleta, RUC diferenciados, importes y editor central | APROBADO | CCI-GR-000038 conserva RUC asociado y RUC de facturación distintos, corte de cortesía y saldo; CCI-GR-000040 muestra boleta. Editor abierto para comprobar campos y motivo obligatorio, sin guardar correcciones ni pagos |
| DC-04 | Cierre, Escape, foco y atrás/adelante sin perder contexto | APROBADO | Escape y botón cierran, eliminan solo `solicitud` y restauran foco en «Ver datos»; `vista=comprobantes` y empresa permanecen. Atrás/adelante cierran/reabren CCI-GR-000040 y muestran la solicitud correcta |
| DC-05 | Acción visible y popup adaptable a 390, 768 y 1440 px | APROBADO | Botón verde oscuro de 44 px en primera columna; popup móvil de 358 px, sin desbordamiento horizontal. Editor con scroll propio y cierre visible; revisión visual a 768×1024 y listado a 1440×900 |
| DC-06 | Suite, lint, typecheck y build | APROBADO | 191 unitarias; Yarn y Next 16.2.10. Build con acceso autorizado a Google Fonts existentes. No requiere migración ni cambia SQL, exportaciones o header |
| DC-07 | Guardado real de corrección, recorrido individual real, otras sesiones, fallos de red reales y auditoría integral de accesibilidad | NO EJECUTADO | Se conserva RPC auditada y editor existentes; contratos/errores cubiertos en unitarias. No se modificaron destinatarios ni cobros reales, no se cambiaron sesiones y no se desplegó frontend productivo |
| DC-08 | «Ver solicitudes» no reabre el comprobante cerrado desde un enlace directo | APROBADO | Fallo reproducido en Chrome: el enlace de empresa arrastraba `solicitud` tras el cierre local. Corregido con `billingListUrl`; repetido el recorrido directo CCI-GR-000038 → cerrar → Ver solicitudes: tabla con dos solicitudes, cero diálogos y URL sin `solicitud`. «Ver datos» de CCI-GR-000040 sigue abriendo su popup con loading |
| DC-09 | Enlaces de empresa y paginación independientes del detalle; regresión técnica | APROBADO | Tres pruebas nuevas para filtros inicialmente con `requestId`, expandir/contraer y ambos niveles de paginación. 194 unitarias, lint, typecheck y build correctos; sin migraciones ni cambios de datos |

### Asistencia simplificada — 29/09/2026

| Caso | Verificación | Estado | Evidencia |
|---|---|---|---|
| AS-01 | Dos filtros principales, secundarios plegados y valores iniciales/históricos correctamente identificados | APROBADO | Render unitario de búsqueda/asistencia; `estado=confirmed` no activa ni abre «Más filtros», mientras Todas/Pendientes/Canceladas y tipo asociado sí cuentan y conservan controles/criterios visibles en enlaces guardados |
| AS-02 | Resumen compacto y acciones masivas solo al seleccionar | APROBADO | Chrome local 1440×900: resumen de 46 px, filtros de 122 px, tabla comienza aproximadamente a 475 px sin selección. Al seleccionar aparece un único bloque de unos 122 px con total/visibles/ocultos, revisión, limpieza, estado, nota desplegable y aplicación |
| AS-03 | Seleccionado fuera de resultados y nota temporal conservados | APROBADO | Seleccionar Bolo FIJO, escribir nota temporal y buscar sin coincidencias: 1 seleccionado, 0 visibles, 1 fuera de vista; nota conservada. Limpiar filtros restaura la persona/nota y limpiar selección retira el bloque. Sin aplicar asistencia |
| AS-04 | Consulta histórica y bloqueo de personas no confirmadas | APROBADO | Más filtros → Todas muestra tres inscripciones; dos pendientes conservan selección deshabilitada y mensaje de confirmación previa. Limpieza retorna a una confirmada; motivo, elegibilidad, límites y confirmación de ocultos permanecen sin cambios |
| AS-05 | Tabla de cinco columnas y nota individual desplegable sin perder operaciones | APROBADO | Render/estructura y Chrome 1440×900: Guardar accesible sin desplazamiento horizontal; inscripción/certificado agrupados, estado/fecha en una celda. Notas siguen usando borradores, nombre de campo y acción individual existentes |
| AS-06 | Móvil/tablet y controles accesibles | APROBADO | Revisión visual a 390×844 y 768×1024: sin desbordamiento del documento; tarjetas antes de `lg`, filtros secundarios cerrados y notas opcionales plegadas. Se conservan etiquetas y controles de 44 px |
| AS-07 | Unitarias, lint, typecheck y build | APROBADO | Seis pruebas nuevas, 200 unitarias correctas; Yarn y Next 16.2.10, build con acceso a Google Fonts existentes. No se modifican consultas, RPC, SQL ni header; sin migración necesaria |
| AS-08 | Guardado real, confirmación masiva con ocultos, auditoría integral de teclado/lectores de pantalla y volumen de participantes | NO EJECUTADO | Las guardas y borradores se comprobaron sin mutaciones; no se guardó asistencia ni se enviaron correos, y esta revisión visual no repite pruebas SQL ni despliega frontend productivo |
| AS-09 | Distribución laptop con revisión expandida y nota abierta | APROBADO | Chrome local 1366×768: contador y acciones en una misma fila; lista revisada en una fila independiente de ancho completo, sin desplazar limpieza ni encabezado. Estado/nota/aplicación distribuidos y contadores equidistantes. Revisión visual también a 390×844 y 768×1024; sin guardar asistencia |
| AS-10 | Regresión tras ajustar distribución y desplegable | APROBADO | 201 unitarias, `yarn lint`, `yarn typecheck`, `yarn build` y `git diff --check` correctos. Prueba estructural exige revisión accesible con `aria-expanded`/`aria-controls` y listado independiente, sin depender de `display: contents` en un desplegable nativo. Sin migración ni despliegue productivo |

### Emisión rápida de certificados — 29/09/2026

| Caso | Verificación | Estado | Evidencia |
|---|---|---|---|
| ER-01 | Un botón usa la elegibilidad completa de la actividad, no solo la página visible | APROBADO | Render en Chrome local: «Emisión rápida» indica 3 listos en la actividad comprobada aunque el listado esté paginado. Acción consulta `get_activity_certificate_candidates_filtered` con `ready`, búsqueda vacía, offset 0 y máximo 20; la ruta administrativa comprueba ámbito y permisos antes de emitir |
| ER-02 | Plantilla/condición previas, confirmación de lote, duplicados y protección de pago opcional | APROBADO | UI a ancho de escritorio y 390×844; control automático después de plantilla y condición, con confirmación explícita que advierte sobre notificaciones. Migración escrita para repetir elegibilidad en `prepare_activity_certificates`; dos unitarias nuevas cubren el contrato. No se ejecutó emisión con personas reales |
| ER-03 | Suite y comprobaciones frontend | APROBADO | 203 unitarias, `yarn lint`, `yarn typecheck`, `yarn build` y `git diff --check` correctos con Next 16.2.10 |
| ER-04 | Prueba SQL y migración vinculada | APROBADO | `supabase db push --linked --dry-run` identificó únicamente `202609290001_certificate_bulk_eligibility.sql`; `supabase db push --linked` la aplicó el 29/09/2026 sin seeds ni roles. La prueba transaccional 031 terminó correctamente con seis aserciones verificadas y `ROLLBACK`; el dry-run posterior devolvió `upToDate: true`, sin pendientes. La firma de la RPC no cambió, por lo que no se requirió regenerar tipos |
| ER-05 | Emisión real, correo y reintentos en un entorno de prueba | NO EJECUTADO | La actividad visible contiene personas reales elegibles: no se pulsó «Emitir» ni se enviaron PDF o correos. Pendiente prueba operativa controlada; aplicar la migración no desplegó el frontend |

### Recuperación de tandas interrumpidas — 29/09/2026

| Caso | Verificación | Estado | Evidencia |
|---|---|---|---|
| ER-06 | Tanda persistente de hasta 20, recuperación de certificados previos sin PDF, inicio repetido sin segunda tanda | APROBADO (SQL) | Migración 202609290002; prueba SQL 032 transaccional con 17 aserciones y `ROLLBACK` |
| ER-07 | Bloqueo por intento, vencimiento, rechazo de token antiguo, elegibilidad revisada y un solo registro de correo | APROBADO (SQL) | SQL 032: reclamo concurrente denegado, bloqueo vencido recuperado y finalización rechazada tras cambiar asistencia; 202609290003 reconcilia PDF terminado por otra ruta |
| ER-08 | Progreso visible, reanudar sin proceso de fondo y conservar plantilla/condición | APROBADO (código) | Componente de progreso y acciones por certificado; 204 unitarias, lint, typecheck y build correctos. Vista administrativa local revisada sin emitir; falta probar cierre real durante una emisión controlada |
| ER-09 | Cierre real durante generación, PDF y webhook; dos administradores; móviles y correo real | NO EJECUTADO | No se interrumpieron emisiones de participantes reales ni se enviaron correos de prueba. Requiere entorno y destinatarios controlados; no se desplegó frontend productivo |

### Exportaciones administrativas en Excel — 29/09/2026

| Caso | Verificación | Estado | Evidencia |
|---|---|---|---|
| EX-01 | Las cinco rutas de inscripción, sugerencias, solicitudes grupales, pagos y datos para comprobantes descargan `.xlsx` con permisos, filtros y límites conservados | APROBADO (código) | Inspección de rutas; todas comparten `createXlsxResponse` y ninguna responde `text/csv`. El enlace de Asistencia reutiliza la exportación de inscripciones |
| EX-02 | Archivo legible por Excel; RUC/DNI como texto, importes numéricos y cadenas que comienzan con `=` sin ejecución | APROBADO (unitarias) | Archivo generado y leído con ExcelJS; encabezados, tipos de celda, contenido, nombre y MIME comprobados. 204 unitarias, lint, typecheck y build correctos |
| EX-03 | Descarga real autenticada con filtros, datos fuera de primera página y apertura en Excel de escritorio/móvil | NO EJECUTADO | No se descargaron datos de participantes reales en esta revisión; BA-12 conserva su estado. No requiere migración de base de datos ni cambia datos persistidos |


## Información profesional y Provincia — 30/09/2026

| Caso | Resultado esperado | Estado |
|---|---|---|
| Escritorio y móvil | Empresa / Organización, RUC, Cargo, Provincia; dos columnas o una, respectivamente | APROBADO (navegador local) |
| Profesional general | Empresa, RUC y Cargo obligatorios; Provincia opcional | APROBADO (unitarias y pgTAP vinculado) |
| Asociado individual | Empresa, RUC y Cargo obligatorios; Provincia opcional | APROBADO (navegador y pgTAP vinculado) |
| Alternar perfiles | Conserva borradores y excluye información profesional del estudiante | APROBADO (navegador y unitarias) |
| Persistencia | Reutiliza address; guarda province_snapshot; posteriores ediciones no cambian snapshots | APROBADO (pgTAP vinculado) |
| Históricos | No convierte direcciones ni completa provincias; permite editar empresa vacía | APROBADO (pgTAP vinculado) |
| Factura | Copia empresa/RUC y conserva dirección fiscal; Provincia no se copia | APROBADO (unitarias y pgTAP vinculado) |
| Excel | Empresa / Organización, RUC, Cargo, Provincia; históricos sin snapshot quedan vacíos | APROBADO (unitarias) |
| Seguridad y cobro | Vista interna, núcleo privado y validación transaccional de comprobantes conservados | APROBADO (pgTAP vinculado) |

Evidencia automatizada: `registration-professional-province.test.ts`, `registrations-export.test.ts` y `033_registration_professional_province_test.sql`. Registrar ambiente y resultados reales antes de publicar; las pruebas aisladas no sustituyen aceptación en Supabase ni envío por n8n.

Verificación del 30/09/2026, árbol de trabajo actual: `yarn lint`, `yarn typecheck`, `yarn build` y 211 pruebas unitarias aprobados. Revisión visual del formulario individual a 1280×900 y 390×844; se comprobó orden, obligatoriedad del RUC de asociados y conservación de borradores al alternar perfiles, sin enviar inscripciones reales.

Se aplicaron las 64 migraciones en PostgreSQL embebido PGlite, con esquemas mínimos de Auth/Storage y funciones de aserción equivalentes para ejecutar las suites 003, 024, 025, 027 (pases), 030 y 033: 230 comprobaciones aprobadas. La fixture antigua de la suite 003 se ajustó a la regla vigente de precio general cero en eventos exclusivos; mantiene el rechazo del recorrido individual. Estas pruebas validan PostgreSQL y las operaciones del repositorio, pero no constituyen ejecución del CLI/pgTAP contra Supabase alojado.

Actualización del 30/09/2026 tras iniciar sesión en Supabase: `supabase db push --linked --dry-run` identificó exclusivamente `202609300001_registration_professional_province.sql`; `supabase db push --linked --yes` la aplicó sin seeds. Se regeneraron los tipos del esquema vinculado en un archivo temporal, se aplicaron las mismas refinaciones de `scripts/refine-supabase-types.mjs` y se verificó `yarn typecheck`.

Las seis suites 003, 024, 025, 027 (pases), 030 y 033 se ejecutaron con pgTAP en la base vinculada: 230 comprobaciones aprobadas. Se usó `finish(true)` en cada suite para que cualquier aserción fallida causara un error del comando; todas terminaron correctamente y revirtieron sus transacciones. La suite 033 queda configurada con ese mismo cierre y su consulta de dirección fiscal restringe el resultado a la actividad de prueba, sin depender de la cantidad de comprobantes reales.

La migración quedó registrada y la vista administrativa dispone de `province_snapshot`. La consulta posterior confirmó cero actividades de la suite 033. El esquema y los tipos de Supabase están actualizados. No se publicó un deployment; continúa pendiente la publicación del frontend en producción.


Actualización adicional del 30/09/2026: RUC pasa a ser obligatorio para toda nueva inscripción individual profesional, tanto general como asociada. Se rechazan valores vacíos, espacios y formatos distintos de 11 dígitos. Los estudiantes siguen sin enviar RUC y la edición administrativa de históricos mantiene sus reglas existentes.

Se aplicó exclusivamente `202609300002_registration_professional_ruc_required.sql` en Supabase vinculado, sin seeds. La migración amplía la validación del núcleo privado y conserva los envoltorios de certificados y comprobantes. Pasaron 211 pruebas unitarias, `yarn lint`, `yarn typecheck`, `yarn build` y seis suites pgTAP vinculadas (003, 024, 025, 027, 030 y 033; 234 comprobaciones con `finish(true)` y rollback). El navegador confirmó RUC marcado obligatorio, patrón de 11 dígitos y rechazo de valor vacío en el formulario general. La publicación del frontend en producción continúa pendiente.


## Horas académicas y corrección de certificados — 30/09/2026

- Certificado incluido y opcional: exige horas mayores que cero en formulario, servidor, PostgreSQL y motor PDF. Actividades sin certificado conservan horas opcionales.
- Corrección explícita por actividad: carga un PDF versionado y actualiza sus horas bajo bloqueo; mantiene códigos, enlaces, fecha de emisión y los demás snapshots; no envía correos.
- Procesamiento en lotes de 20 con progreso y reintento de pendientes; certificados revocados y actividades archivadas se excluyen.
- Migración `202609300003_certificate_academic_hours_correction.sql` revisada con dry-run y aplicada a Supabase vinculado sin seeds ni backfill. Tipos vinculados regenerados y refinados.
- Pasaron las suites pgTAP 016, 020, 030, 031, 032 y 034 con `finish(true)` y rollback: 168 comprobaciones de permisos, horas positivas, snapshots, concurrencia, auditoría, ausencia de correos, emisión y tandas existentes.
- Evento real: II Encuentro Académico “A Otro Nivel”, id `c0a5e073-97d5-437c-a353-e6e5256edc2b`, actualizado por el operador a 3 horas; 143 certificados conservaban snapshot de 0. La consulta fue de lectura y no ejecutó su regeneración. La vista local solicita iniciar sesión en el panel administrativo para realizar la corrección explícita. El frontend en producción aún requiere publicación.

Validación final: 215 unitarias aprobadas, `yarn lint`, `yarn typecheck` y `yarn build` correctos. La consulta posterior confirmó 143 certificados vigentes con PDF y snapshot 0, actividad en 3 horas y cero actividades de prueba 034. La corrección masiva real sigue pendiente de ejecución administrativa. La revisión visual del panel autenticado está pendiente: el navegador local presentó el login.


Actualización de progreso del 30/09/2026: barra accesible con conteo, porcentaje y tiempo transcurrido en la regeneración por horas. El total usa el mismo filtro que procesa los PDF (actividad, vigencia, documento disponible y horas diferentes); se actualiza desde reemplazos confirmados por lote. Unitarias cubren lotes, terminación, avance parcial, reintento y valores ARIA. Revisión local autenticada: el panel mostró 0 de 23 pendientes, coherente con la consulta actual; esta comprobación fue de lectura y no inició ninguna regeneración.

Validación del progreso: 218 pruebas unitarias aprobadas y `yarn lint`, `yarn typecheck`, `yarn build` correctos. El cambio utiliza consultas existentes del esquema y no requiere migración. El avance se actualiza tras cada lote confirmado y el contador de tiempo se actualiza durante la espera.

Revisión del conteo parcial: consulta de solo lectura en Supabase para «A Otro Nivel» confirmó 143 certificados con PDF, 120 con las 3 horas actuales y 23 pendientes; la auditoría registra 120 correcciones. El contador de la ejecución no representa el acumulado histórico. Cada lote consulta ahora los pendientes restantes; solo anuncia finalización con cero pendientes y refresca el panel también después de una interrupción. La causa concreta de la interrupción del navegador no quedó verificada. No se inició una nueva regeneración durante esta revisión. Validación: 219 unitarias y `yarn lint`, `yarn typecheck`, `yarn build` aprobados.


## Inscripción estudiantil configurable — 30/09/2026

| Caso | Resultado | Evidencia |
|---|---|---|
| Configuración para eventos y capacitaciones | APROBADO | Booleano obligatorio, predeterminado true; guardado explícito y edición antigua sin campo conservados |
| Rechazo SQL del perfil estudiante | APROBADO | RPC pública bloquea eventos gratuitos, pagados y capacitaciones antes de modificar personas, asistencia, cupos, comprobantes o notificaciones |
| Profesionales y asociados | APROBADO | Empresa/RUC/cargo obligatorios; organización universitaria permitida para profesional; confirmación gratuita conservada |
| Históricos y cambios de política | APROBADO | Restringir no modifica la inscripción estudiantil anterior; una pestaña antigua se rechaza y reabrir permite nuevas inscripciones |
| Grupos, pases, facturación y tarifas | APROBADO | Regresiones SQL 025, 027 de pases, 030, 033 y 028 de tarifas; rollback de datos de prueba |
| Escritorio y móvil | APROBADO | Formulario de prueba local a 1280×900 y 390×844: aviso, solo perfil profesional, campos académicos excluidos, requisitos profesionales y sin desbordamiento horizontal; ruta temporal retirada antes del build |
| Opción administrativa y exclusividad | APROBADO | Páginas locales autenticadas de nuevo evento y nueva capacitación: viene activada; ocultar por exclusividad y volver conserva la selección. Sin guardar actividades reales |
| Migración y tipos | APROBADO | Migración 202609300004 aplicada sin seeds; tipos regenerados desde Supabase. Consulta posterior: 11 actividades, ninguna restringida automáticamente |
| Publicación del frontend | A CARGO DEL USUARIO | El usuario indicó que revisará/publicará por su cuenta; no se realizó despliegue de Vercel |

Validación: 224 pruebas unitarias y 2 pruebas de caché pública, `yarn lint`, `yarn typecheck` y `yarn build` aprobados. SQL con finalización estricta y rollback: 035 (36), 033 (34), 030 (62), 025 (34), 027 de pases (30), 028 de tarifas (6): 202 aserciones. La restricción controla el perfil declarado; no acredita vínculo laboral ni requiere aprobación manual.

## Banner compacto y preventa opcional — 02/10/2026

| Caso | Resultado | Evidencia |
|---|---|---|
| Banner principal y tarjeta de inscripción | APROBADO | Proporción 25:8, encuadre centrado con franjas animadas estrechas; cuota de pases indicada solo en el encabezado, aclaración de disponibilidad sin repetir la cantidad y orden de tarifas antes del botón |
| Preventa opcional por público | APROBADO | Sin tarifa configurada se usa regular; públicos general y asociado independientes; exclusivo solo admite tarifa asociada; gratuitos, capacitaciones y certificados mantienen sus reglas |
| Administración: crear, editar, limpiar y borradores | APROBADO | Zod y SQL validan importe positivo, dos decimales y menor que regular; borrador sin fecha permitido; publicación exige fecha; clientes antiguos conservan campos omitidos y nulos explícitos eliminan preventa |
| Día completo de Lima | APROBADO | 20/10/2026 se guarda como 21/10/2026 00:00 America/Lima; unitarias y SQL verifican el último instante de preventa y la frontera exacta del precio regular |
| Vencimiento sin intervención | APROBADO | Prueba visual con vencimiento a tres segundos: tarjeta y formulario cambian a regular; catálogo y carrusel usan configuración y reloj, sin congelar una cotización en caché |
| Precio cambiado y cliente antiguo | APROBADO | RPC individual y grupal rechazan `PRICE_CHANGED`; antes de escribir personas, cupos, pases, solicitudes o outbox; formularios mantienen datos y requieren nuevo envío con resumen actualizado |
| Snapshots, pagos y comprobantes | APROBADO | Registro individual conserva tarifa de preventa; validación de pago posterior al corte mantiene ese importe; vista de comprobantes y exportadores leen snapshots y totales históricos |
| Grupos mixtos y gratuitos | APROBADO | Cortesía con precio cero, tarifa de preventa en plazas pagadas y total/notificación calculados desde snapshots; grupo íntegramente gratuito sin comprobante; replay después del corte conserva precio y solicitud originales |
| Recorridos anteriores | APROBADO | Regresiones SQL de grupos, versiones de padrón, pases, tarifas, pagos, comprobantes, Provincia y política estudiantil; ninguna prueba envía correos reales |
| Escritorio, tablet, móvil y teclado | APROBADO | Chrome local a 1440×900, 768×1024 y 390×844 sin desbordamiento horizontal; acceso por Tab y foco visible; borrador de preventa conservado al alternar gratuidad/exclusividad |
| Configuración administrativa en navegador | COMPONENTES VERIFICADOS | La sesión administrativa local solicitó acceso. Se revisaron los mismos componentes con datos ficticios en una ruta temporal sin guardado; creación/edición verificadas mediante RPC con rollback. Ruta retirada antes del build final |
| Migración y tipos | APROBADO | `202610020001` aplicada al proyecto vinculado, sin seeds ni configuración automática de eventos existentes; tipos regenerados desde Supabase |
| Frontend | PREPARADO PARA PUBLICACIÓN | Publicación a cargo del usuario. Configurar precios y fecha desde administración después de publicar |

Base de trabajo: `c88d067`, con cambios locales anteriores conservados. Validación automatizada: 234 unitarias, 2 pruebas de conservación de medios/caché y 311 aserciones SQL con `finish(true)` y rollback: 036 (49), 025 (34), 026 (9), 027 de pases (30), 028 de tarifas (6), 028 de pagos (51), 030 (62), 033 (34), 035 (36). `yarn lint`, `yarn typecheck` y `yarn build` aprobados. No se ejecutaron inscripciones reales, cobros ni envío de correos durante la revisión visual. La concurrencia se protege mediante bloqueos transaccionales e idempotencia; esta ejecución no incluyó carga simultánea desde navegadores distintos.

### Presentación del detalle de actividad — 02/10/2026

Cabecera fuera de las tarjetas, con etiquetas de tipo/modalidad/exclusividad, título y fecha con icono de calendario. El lugar se conserva en la tarjeta y en Cómo llegar; se retira de la cabecera. El banner mantiene la altura compacta de 25:8 y usa encuadre centrado con recorte del excedente para ocupar el ancho disponible. Las franjas animadas miden 8 px por lado en móvil y 12 px desde tablet, con arcos de menor presencia y brillo, esquinas menos redondeadas y sombra suave. La tarjeta queda a la derecha en escritorio y después del banner en móvil/tablet. Los banners del catálogo conservan su imagen completa y decoración.

Verificación visual aprobada a 1440×900, 768×1024 y 390×844, sin desbordamiento horizontal. La animación está activa y la pausa global funciona también con teclado. El enlace Volver al catálogo conserva foco visible. Pasaron las 13 pruebas existentes de banners y conversión, además de `yarn lint`, `yarn typecheck` y `yarn build`. La revisión solo consultó actividades existentes; no guardó cambios administrativos ni inscripciones.


## SEO de inicio y eventos — 2026-10-05

| Caso | Escenario y resultado esperado | Verificación | Estado |
|---|---|---|---|
| SEO-E01 | Inicio conserva banners, presenta un único H1 permanente y enlaces a los tres catálogos; sección de próximos eventos H2 | Unitarias y HTML público | EJECUTADO |
| SEO-E02 | Agenda vacía o filtrada mantiene la introducción y acceso al historial; capacitaciones conserva contenido y rutas | HTML y revisión responsive | EJECUTADO |
| SEO-E03 | Historial sin límite de diez días; máximo seis en catálogo y doce por página, orden real descendente y total exacto | `039_public_event_history_test.sql` | EJECUTADO, 20 comprobaciones SQL |
| SEO-E04 | Una sesión futura impide tratar el evento como realizado; sesiones eliminadas se ignoran; sin hora final se utiliza el inicio | SQL y unitarias | EJECUTADO |
| SEO-E05 | Anónimo no obtiene borradores, ocultos, archivados, eliminados, cancelados ni capacitaciones en historial; slug reservado también en SQL | SQL bajo rol `anon` | EJECUTADO |
| SEO-E06 | Canonical propio para paginación; filtros `noindex, follow`; fuera de rango 404; sitemap contiene historial | HTTP/HTML, SQL y revisión de metadatos | EJECUTADO |
| SEO-E07 | Sin `EventCompleted` ni ofertas vencidas; preventa, frontera Lima y cupos coherentes; ubicación desconocida no se inventa | `tests/unit/event-seo.test.ts` | EJECUTADO |
| SEO-E08 | Programa en texto visible junto a imágenes; dirección legible sin iframe; capacitaciones conserva su presentación | Unitarias de renderizado | EJECUTADO |
| SEO-E09 | Móvil, tableta y escritorio sin desbordamiento; historial consultable con teclado | Navegador local, 375/768/1440 px | EJECUTADO |
| SEO-E10 | Search Console antes/después, publicación frontend, Rich Results en producción y enlaces institucionales | Operación externa | PENDIENTE, requiere publicación y acceso a la propiedad |

Cierre local: 243 unitarias, 24 comprobaciones SQL y cinco pruebas HTTP/HTML aprobadas; `yarn lint`, `yarn typecheck` y `yarn build` correctos. El marcado incluye los ponentes reales también en las sesiones; su ausencia sigue siendo una advertencia recomendada cuando no hay ponentes registrados. Evidencia, mediciones y límites en [Entrega SEO de inicio y eventos](seo-inicio-eventos-2026-10-05.md).

## Contacto público en eventos exclusivos (05/10/2026)

| Caso | Resultado esperado | Evidencia |
|---|---|---|
| Detalle exclusivo para asociados, listado o por enlace directo | Sin comunidad de WhatsApp, «Quiero más información», Lugar ni Contacto en la tarjeta; sin divisor vacío | Navegador local: Prueba aniversario, no listado |
| Inscripción del mismo evento | Sin comunidad de WhatsApp; conserva el formulario grupal y precios | Navegador local: navegación desde «Inscribirme» |
| Evento abierto | Conserva un único botón de comunidad, consulta por WhatsApp y datos de lugar/contacto | Navegador local: encuentro de sostenibilidad |
| Contador y datos del evento | Contador e inscripción visibles; ubicación disponible en «Cómo llegar» | Navegador local, sin desbordamiento horizontal |

La condición depende de `type = event` y `members_only`, no de la visibilidad del catálogo. No requiere migración ni modifica registros o reglas de inscripción.

## Presentación unificada del portal (05/10/2026)

Inicio, eventos, capacitaciones, historial y cursos comparten tarjetas con imagen completa, título siempre visible y acciones claras. Los catálogos usan tres columnas en escritorio, dos en tableta y una en móvil; el único resultado ocupa el ancho con distribución horizontal en escritorio. La agenda mantiene su H2 y una explicación breve. Los filtros de actividades están plegados inicialmente y abiertos cuando hay criterios activos; su búsqueda y envío siguen siendo GET.

Inicio comienza con el hero. Se elimina el encabezado superior y sus botones duplicados; el H1 se integra en el buscador existente. Las actividades se exploran en filas con controles de navegación cuando hay varias opciones. No se añaden cursos a inicio y se mantiene el video original del Campus. Los títulos completos siguen en HTML, con navegación de teclado, encuadre íntegro, fondos animados, precios, preventa y acciones según disponibilidad. El campus privado conserva progreso e ingreso a sus cursos.

Verificación local: 243 unitarias y lint aprobados tras retirar el encabezado duplicado. Inicio conserva un H1, el video original y cero tarjetas de cursos. En 375 px se verificaron inicio, eventos, cursos y capacitaciones sin desbordamientos, incluidos filtros desplegados; en 768 px, historial en dos columnas; en 1440 px, distribución horizontal del resultado único y navegación a inscripción exclusiva. Búsqueda GET y filtros activos conservados; imágenes cargadas y encuadre completo. Cierre aprobado: `yarn typecheck`, `yarn build`, cinco pruebas HTTP de SEO y ocho comprobaciones HTTP de páginas/contactos. La compilación inicial sin acceso de red no descargó las fuentes de Google; el reintento con acceso terminó correctamente. Vista previa compilada disponible en el puerto 3100; publicación externa a cargo del usuario.


## Banners 5:2 y resplandor continuo — 05/10/2026

Este ajuste sustituye el encuadre 25:8 y las franjas laterales descritos en la revisión del 02/10/2026. La medida recomendada es 2000 × 800 px y no constituye una restricción de carga.

| Caso | Criterio de aceptación | Resultado |
|---|---|---|
| BAN-01 | Inicio, catálogos, historial y detalles usan marcos 5:2 en móvil, tableta y escritorio; el texto largo no estira las tarjetas destacadas | APROBADO |
| BAN-02 | Imágenes 5:2 llenan el marco; panorámicas, cuadradas y verticales conservan toda la imagen, centrada y sin relleno interior | APROBADO |
| BAN-03 | Fondo verde continuo y dos halos lima detrás de la imagen; ciclos de 2,5/3 s, intensidad discreta en tarjetas y más visible en hero/detalles | APROBADO |
| BAN-04 | Pausa global mediante teclado y movimiento reducido dejan el fondo iluminado y estático; elementos decorativos no interceptan interacciones | APROBADO |
| BAN-05 | Textos de actividades relacionadas y frase del Campus fuera del banner; sin desbordamiento, recortes de imagen ni saltos al cargar | APROBADO |
| BAN-06 | Administración indica 2000 × 800, 5:2; se mantienen formatos, 5 MB y compatibilidad con originales históricos | APROBADO |
| BAN-07 | Video del Campus, ausencia de tarjetas de cursos en inicio, rutas, caché y precarga única del carrusel se conservan | APROBADO |
| BAN-08 | Unitarias, lint, typecheck y build completan sin errores | APROBADO |

No se requieren migraciones, seeds, cambios de datos ni reemplazo de archivos. Publicación del frontend a cargo del usuario.

Evidencia: 242 pruebas unitarias, 5 pruebas HTTP de SEO, `yarn lint`, `yarn typecheck` y `yarn build` aprobados. Revisión de ocho rutas públicas a 375×812, 768×1024 y 1440×900; 24 mediciones con proporción 2,5 (tolerancia de redondeo 0,005) y sin desbordamiento. Ficha de capacitación comprobada también a 812×375. Prueba visual temporal fuera del repositorio con imágenes SVG 5:2, panorámica, cuadrada y vertical, y tarjeta destacada de título largo: imagen completa y marco estable. Movimiento y pausa comprobados en navegador, incluyendo cambio con barra espaciadora y foco en la casilla nativa del portal. Movimiento reducido verificado en las reglas compiladas: ambas animaciones están dentro de `prefers-reduced-motion: no-preference`; el fondo y los halos permanecen visibles sin animación. Medida y compatibilidad de carga de actividades comprobadas mediante renderizado del componente; cursos reutilizan la misma indicación con formatos y límite intactos. No se efectuaron guardados administrativos.

Ajuste de intensidad del 05/10/2026: el movimiento de los halos recorre ±18 % horizontal y ±15 % vertical, con mayor brillo. Dos líneas LED lima de 2 px recorren los bordes superior e inferior cada 3 y 3,8 segundos, para que el movimiento también se vea cuando la imagen llena el marco 5:2. No añaden relleno al marco ni alteran el encuadre. Ambas líneas respetan la pausa global y el movimiento reducido.

Verificación del ajuste LED: 6 pruebas unitarias de banners, lint de los componentes modificados, `yarn typecheck` y `yarn build` aprobados. En inicio se comprobaron desplazamientos distintos entre lecturas, ciclos de 2,5/3 s y 3/3,8 s, líneas de 2 px, proporción 5:2 y ausencia de desbordamiento. La pausa con casilla y barra espaciadora detiene/reanuda tanto halos como líneas LED; las cuatro animaciones compiladas están condicionadas a movimiento no reducido.

Refuerzo LED final: líneas de 8 px en hero/detalles y 6 px en tarjetas, con núcleo blanco, sombra lima y ciclos de 1,8/2,4 s; halos de 2,5/3 s y recorridos de ±25 %/±20 %. Sustituye los valores anteriores de intensidad y velocidad.

Verificación del refuerzo final: 6 unitarias de banners, lint de los componentes modificados y compilación con TypeScript aprobados. El navegador confirmó líneas de 8/6 px, núcleo blanco, resplandor lima de 16 px, ciclos de 1,8/2,4 s y marcos 5:2 sin desbordamiento.

Efecto al pasar el mouse: hero y tarjetas usan brillo al 90 %, sin aumentar luminosidad. Se verificó en navegador `brightness(0.9)` con hover activo y marco 5:2; las 6 unitarias de banners, lint de los archivos modificados y build con TypeScript pasaron.

### Estilos con Tailwind y movimiento nativo

Las luces y la entrada de tarjetas pasan a Web Animations, conservando recorridos e intensidad. Esta implementación sustituye las referencias anteriores a keyframes CSS compilados.

| Caso | Criterio de aceptación | Resultado |
|---|---|---|
| EST-01 | `globals.css` contiene solo importación de Tailwind y tokens de colores/fuentes, sin selectores ni keyframes de componentes | APROBADO |
| EST-02 | Las cuatro luces se pausan y reanudan sin reiniciar su progreso; movimiento reducido mantiene iluminación estática y los efectos se limpian al desmontar | APROBADO |
| EST-03 | El botón de WhatsApp mantiene márgenes seguros y separación de la barra fija de cursos en móvil mediante Tailwind | APROBADO |

Evidencia de la implementación sin CSS manual: 244 unitarias, `yarn lint`, `yarn typecheck` y `yarn build` aprobados. El navegador confirmó desplazamiento de luces, pausa estable entre lecturas y reanudación por teclado. Movimiento reducido y limpieza de efectos comprobados mediante pruebas del controlador. Inicio y curso mantienen 5:2, sin desbordamientos; WhatsApp conserva 16 px de margen en móvil, 88 px sobre la barra fija del curso y 24 px en escritorio. `globals.css` contiene exclusivamente la importación de Tailwind y tokens de colores/fuentes.

## RUC opcional para público general — 20/10/2026

Este cambio sustituye la obligación de RUC para profesionales generales del 30/09/2026. Empresa / Organización y Cargo continúan siendo obligatorios. El RUC vacío o compuesto de espacios es válido para público general; un RUC informado debe tener 11 dígitos. Asociados individuales y grupos exclusivos mantienen la identificación por RUC. La facturación conserva sus requisitos independientes.

- Verificar envío general sin RUC, con espacios y con 11 dígitos; rechazar formatos inválidos.
- Verificar obligatoriedad dinámica al alternar público general/asociado y omisión de campos profesionales en estudiantes.
- Verificar en SQL snapshot nulo sin RUC y conservación de validaciones de empresa, asociados, precios y comprobantes.
- Migración: `202610200001_registration_general_ruc_optional.sql`; sin cambios de tablas, firmas RPC, tipos generados ni datos históricos.

Estado: migración `202610200001_registration_general_ruc_optional.sql` aplicada en Supabase vinculado, sin seeds. Aprobados 250 tests unitarios, `yarn lint`, `yarn typecheck` y `yarn build`. Suites SQL 033 y 035 aprobadas: 71 comprobaciones con `finish(true)` y rollback. El frontend queda preparado para publicación.
# Certificados de ponentes — Hito 18

| Recorrido | Resultado esperado |
| --- | --- |
| Emitir en evento/capacitación en borrador o publicada | PDF de reconocimiento, sin horas ni requisitos de pago/asistencia |
| Revisar rol | Valor de actividad o Ponente; ajuste no modifica la actividad |
| Editar nombre antes de emitir | Permite completar nombres y quitar tratamientos; solo cambia el certificado, no Catálogos; reintentos conservan el nombre impreso |
| Repetir emisión | Un certificado por actividad y ponente; conserva snapshots |
| Interrumpir emisión | Terminados disponibles; pendientes recuperables tras vencer bloqueo |
| Ponente con/sin correo | Correo válido obligatorio al emitir; sin correo no se selecciona ni prepara/finaliza; al emitir se crea notificación única |
| Retirar asignación tras emisión | Conserva documento e historial administrativo |
| Cambiar nombre/rol/título/plantilla | Certificado emitido conserva los datos originales |
| Regenerar/revocar | PDF conserva snapshots; revocación exige motivo y deja auditoría |
| Archivar actividad | Solo lectura; se aplica política vigente de visibilidad pública |
| Consultar DNI o Campus | Incluye certificados de ponentes finalizados al registrar su DNI; cuenta Campus con el mismo documento de tipo DNI |
| Anónimo/estudiante | No puede consultar candidatos ni emitir |

## Ampliación Hito 18 — identidad y búsqueda de ponentes

| Caso | Criterio de aceptación |
| --- | --- |
| Perfil sin DNI | Se puede guardar en Catálogos o creación rápida; no preparar/recuperar/finalizar certificados nuevos |
| DNI inválido o duplicado | Ocho dígitos, ceros iniciales conservados; conflicto muestra perfil relacionado sin crear huérfanos ni fusionar |
| Registrar DNI inicial | Operador o administrador, incluso con certificados históricos; cambio auditado |
| Corregir DNI con historial | Solo administrador, motivo y confirmación; rechazo de ediciones obsoletas y de eliminación del DNI |
| Cambio de correo/teléfono/nombre | No altera ni borra el documento privado; no modifica el nombre del certificado |
| Editar desde «Datos del ponente» | Diálogo en la misma pantalla con DNI, correo y perfil completo; reutiliza validaciones de Catálogos y límite de fotografía de 5 MB |
| Guardado desde diálogo | No navega a Catálogos, no dispara emisión ni pierde selección; actualiza modo de entrega y conserva nombre personalizado/snapshots |
| Permisos del editor | Sesión interna, vínculo a la actividad/historial y actividad no archivada comprobados tanto al leer como al guardar |
| Correo requerido en emisión | Validación en UI, acción y RPC; direcciones inválidas o ausentes bloquean nuevas emisiones y recuperación/finalización de pendientes |
| Correo retirado tras preparar | Finalización bloqueada sin modificar PDF ni notificar; registrar correo válido permite recuperar con los mismos snapshots |
| Históricos sin correo | Conservan token, consulta y descarga; no se reemiten ni notifican automáticamente |
| Certificado anterior sin DNI | Token, QR y descarga se conservan; completar DNI lo incorpora sin regeneración |
| Consulta sin cuenta ni people | Encuentra el historial finalizado del ponente; no incluye pendientes ni datos privados |
| Campus posterior | Mismo DNI de sesión encuentra historial anterior; CE coincidente o DNI diferente no acceden |
| Participante y ponente | Se combinan sin duplicar ID, ordenados por emisión; tarjetas muestran rol y nombre del snapshot |
| Corrección de identidad | Historial pasa al DNI corregido; PDF, código, token y nombre impreso permanecen intactos |
| Revocados y archivados | Revocado visible sin descarga; eliminado/archivado excluido conforme a política vigente |
| Escritura y lectura privadas | Anónimos/estudiantes sin acceso a identidad; mutaciones solo por RPC con permisos y auditoría |

Evidencia: suite SQL transaccional `040_speaker_certificate_dni_lookup_test.sql`, regresiones `038`, `015`, `010`, `018` y unitarias de validación y tarjetas. Las pruebas no envían correos ni dejan registros de prueba persistentes. Comprobación visual interactiva en escritorio/móvil pendiente de la sesión administrativa de prueba.

23/10/2026: migración `202610230002` aplicada y verificada en Supabase vinculado; RLS activo, tipos regenerados y ausencia de fixtures persistentes comprobada. Aprobadas 193 comprobaciones SQL (65 nuevas y 128 de regresión), 261 unitarias, lint, typecheck y build. El despliegue del frontend es independiente.

Edición integrada de perfiles desde emisión (23/10/2026): 269 unitarias aprobadas, incluidas ocho nuevas; lint, typecheck, build y diff-check aprobados. No necesita nueva migración. Verificación visual con sesión administrativa tras desplegar el frontend; las pruebas no alteraron perfiles reales ni enviaron correo.

Correo obligatorio en emisión (23/10/2026): `202610230003` aplicada en Supabase y guardia comprobada activa; tipos regenerados. 121 comprobaciones SQL (038/040/041) con rollback y 273 unitarias aprobadas, además de lint, typecheck, build y diff-check. Sin perfiles de prueba persistentes ni envíos reales. El frontend sigue su despliegue habitual y n8n no necesita cambios.

## Hito 19 — Privacidad y autorizaciones (26/10/2026)

| Caso | Criterio | Evidencia / estado |
|---|---|---|
| H19-01 | Política `/privacidad`, canonical, pie del portal, texto versionado y contacto comercial | APROBADO: unitarias y navegador móvil; sin desbordamiento |
| H19-02 | Casillas independientes, desmarcadas, publicidad opcional por correo y WhatsApp; textos v2 breves sin repetición de baja | APROBADO: unitarias y revisión del formulario individual en móvil/escritorio y registro de cuenta |
| H19-03 | Falta de aceptación, booleanos falsos/cadenas y versión obsoleta se rechazan antes de cambios | APROBADO: Zod, acción y SQL 042; foco/ARIA comprobados en formulario individual |
| H19-04 | Grupo completo, autorización del representante y reintentos sin duplicar evidencias, incluso con otra versión vigente | APROBADO: SQL 042 y unitarias del estado controlado; recorrido visual completo pendiente de sesión de prueba |
| H19-05 | Cuenta nueva conserva constancia fuera de metadata mutable; cuenta anterior acepta al matricularse y no repite por curso | APROBADO: SQL 042 y regresión 006/007; recorrido autenticado visual pendiente |
| H19-06 | Matrícula fallida revierte autorización; cursos concedidos y datos de personas existentes se conservan | APROBADO: SQL 042 |
| H19-07 | RLS, helpers privados e inmutabilidad de versiones y constancias | APROBADO: SQL 042; sin lectura global para alumnos ni escritura directa pública |
| H19-08 | Publicidad desmarcada no revoca permiso previo; baja auditada excluye exportación y no cancela inscripciones | APROBADO: SQL 042; formulario interno y descarga visual pendientes de sesión interna |
| H19-09 | Pases, grupos, datos profesionales, política de estudiantes, precios y comprobantes conservan reglas | APROBADO: regresiones 025/027/033/035/036 |
| H19-10 | Despliegue compatible, sin consentimientos históricos inventados ni fixtures persistentes | APROBADO: migraciones y comprobación de guardia falsa; sin seeds |
| H19-11 | Frontend publicado, comprobación productiva y activación explícita de exigencia SQL | PENDIENTE: proceso habitual de publicación del usuario; no ejecutar rollout antes |

279 pruebas unitarias, 341 comprobaciones SQL (61 del hito y 280 de regresión), lint, typecheck, build y diff-check aprobados. Las pruebas SQL usan `finish(true)` y rollback. Se regeneraron tipos del esquema vinculado. Las comprobaciones de UI no enviaron registros ni crearon cuentas reales.

Analytics conserva su comportamiento actual sin aviso de cookies por decisión expresa. La política lo informa; no se registran autorizaciones analíticas automáticas. Ese consentimiento permanece pendiente y no forma parte de los criterios aprobados.

## Capacitaciones no listadas — 13/11/2026

| Caso | Criterio | Resultado |
|---|---|---|
| VIS-01 | «Mostrar en el portal» aparece al crear y editar eventos y capacitaciones; los nuevos se listan por defecto | APROBADO: validación de formulario y SQL 043 |
| VIS-02 | Una capacitación no listada queda fuera de inicio, catálogo, búsqueda, relacionados, recomendaciones y sitemap; su ficha indica `noindex, follow` y omite JSON-LD de actividad | APROBADO: revisión de filtros compartidos y prueba de la regla de indexación |
| VIS-03 | Detalle, disponibilidad e inscripción por enlace directo conservan las reglas de publicación y cupos | APROBADO: SQL 043 con inscripción anónima transaccional |
| VIS-04 | Volver a listar no cambia el slug ni cancela inscripciones. Omitir la visibilidad al editar conserva el valor guardado | APROBADO: SQL 043 |
| VIS-05 | «No listado», filtro de visibilidad y «Copiar enlace» siguen disponibles en el listado administrativo | APROBADO: reutiliza el listado y enlace por tipo de actividad |

Migración `202611130001_training_listing_visibility.sql` aplicada en Supabase tras dry-run, sin seeds ni cambios a actividades existentes. Aprobadas 281 unitarias, 73 comprobaciones SQL con rollback (043, 035 y 039), lint, typecheck y build. No cambia el esquema TypeScript generado. Pendiente publicar el frontend y verificar el control en una sesión administrativa de producción. No listado permite acceso a quien tenga el enlace; no es un permiso de acceso privado.

## Hito 20 — Tipos de certificados y firmas personalizables

| Caso | Criterio | Verificación |
|---|---|---|
| H20-01 | Acceso por Catálogos y Certificados. Edición administrativa y emisión interna según permisos | Navegador local y SQL 044 |
| H20-02 | Compatibilidad por tipo, convivencia de modelos compartidos y predeterminados específicos | SQL 044 y pruebas unitarias |
| H20-03 | Una firma centrada, dos lado a lado, tres en una fila y cuatro en dos filas | Cuatro PDF renderizados y pruebas unitarias |
| H20-04 | Límite de 5 MB, verificación del formato real, proporción y transparencia, respaldo para firmas antiguas | Validación en editor y servidor, PDF y SQL 044 |
| H20-05 | Vista previa de cambios sin guardar, con la misma composición del PDF de emisión y la marca de muestra | Comparación de PDF renderizados y navegador local |
| H20-06 | Reconocimiento con variables, textos extensos, QR con margen de cuatro módulos, ponentes sin horas y cursos sin fechas | PDF renderizados, verificación de los módulos del QR y pruebas unitarias |
| H20-07 | Cambio de imágenes solo para nuevas emisiones, históricos conservados y bloqueo durante tanda activa | SQL 044 y regresiones |
| H20-08 | Editor usable con teclado y en móvil, despliegue del frontend y comprobación administrativa | Vista previa, reordenamiento y guardado probados en navegador local a 390 y 1370 px con sesión y datos simulados. Publicación y comprobación en producción pendientes |
| H20-09 | La desactivación y el retiro conservan al menos un modelo activo para la emisión automática del Campus | SQL 044, regresión 010 y migración `202611130004` |

Migraciones `202611130002`, `202611130003` y `202611130004` aplicadas y verificadas en Supabase el 13/11/2026. La suite del hito pasó 43 comprobaciones SQL con rollback y se repitieron las regresiones de cursos y tandas de actividad. Pasaron 285 unitarias, dos pruebas de integración de caché, lint, typecheck y build. Las pruebas y vistas previas usaron datos ficticios.

## Regeneración de título y horas — 19/11/2026

| Caso | Resultado |
|---|---|
| Validación previa al PDF | La consulta incluye `recipient_type` y satisface el esquema de generación. Prueba con proyección de columnas de PostgREST |
| Detección | Incluye diferencias de título, horas o ambas. Se verifican títulos con comas, comillas y paréntesis |
| Corrección explícita | El panel muestra el título y las horas objetivo y confirma ambos antes de regenerar |
| Escritura y concurrencia | SQL 045 valida permisos, actividad, valores actuales, ruta previa, revocación, archivo y auditoría |
| Historial | Se conservan código, token, nombre, fechas y diseño. Los avisos por correo siguen el flujo existente |
| Compatibilidad | SQL 034 verifica la operación anterior de corrección de horas |
| Caso reportado | Consulta de solo lectura confirmó ocho pendientes, de 100 a 125 horas, con títulos diferentes. Sus PDF con los datos actuales se generaron correctamente en memoria |

Aplicada `202611190001_certificate_title_hours_correction.sql` y regenerados los tipos. Pasaron 288 unitarias, 41 comprobaciones SQL con rollback, lint, typecheck y build. Pendiente publicar el frontend y ejecutar la regeneración administrativa de los documentos reportados.

## Reactivación de inscripciones — 20/11/2026

| Caso | Criterio y evidencia |
|---|---|
| Acceso administrativo | Inscripción cancelada ofrece Reactivar inscripción, en tabla y tarjetas. Diálogo probado a 1366 y 390 px, con Escape y retorno del foco |
| Gratuita y pago confirmado | Recuperan Confirmada. Se preservan identidad, código, precios, datos del certificado y fecha de confirmación original cuando existe |
| Pago pendiente | Recupera Pendiente y puede continuar por Pagos. Se verifica también en una plaza grupal |
| Cupos y duplicados | El bloqueo de la actividad serializa la comprobación. Cupo lleno u otra inscripción activa de la misma persona rechazan la reactivación |
| Pases gratuitos | Recuperación permitida con el pase asignado. Un pase transferido impide reactivar la plaza anterior y no crea una cortesía adicional |
| Actividad y permisos | Rechazo de anónimos, estudiantes, actividad archivada, cancelada o eliminada |
| Auditoría e idempotencia | Se guardan actor, fecha, motivo y estados anterior/nuevo. Repetir una inscripción activa conserva el registro |
| Recordatorios y avisos | Confirmación restaura un recordatorio futuro por sesión. Se retiran los avisos de cancelación pendientes |
| Caché y mensajes | Se invalidan disponibilidad pública y vistas administrativas. El mensaje indica Confirmadas o Pendientes para encontrar la inscripción tras salir del filtro Canceladas |

Migración `202611200001_reactivate_registration.sql` aplicada en Supabase. Pasaron 290 unitarias, 181 comprobaciones SQL transaccionales (27 nuevas y 154 de regresión), lint, typecheck y build. El recorrido de navegador usó sesión y registros simulados. Pendiente publicar el frontend y comprobar la opción con una sesión administrativa en producción.
