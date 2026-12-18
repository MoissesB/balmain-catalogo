# Innova — contrato task-mail-v1 (18-12-2026)

## Estado vigente: activación QA autorizada, versión10

La confirmación puntual de crear/guardar la clave fue recibida del titular y ejecutada. Producción v10 del18dic17:43 mantiene la mismaURL, cuentaMailApp, acceso y recuperación. TASK_MAIL_CONFIG está habilitada exclusivamente con una entrada QA propia validada, testOnly:true: asunto obligatorio «[PRUEBA INNOVA API]» y aviso de conexión ficticia. Ningún destinatario del equipo/cliente está habilitado todavía.

La credencial aleatoria32bytes se creó en carpeta local de acceso restringido y se guardó en ScriptProperties, nunca en Git, URL, logs o esta documentación. Ubicación privada comunicada directamente al dueño del portal. El adapter de su backend debe consumir esas variables; este chat no editó su repo ni Hostinger. No hay otra aprobación de la clave pendiente para este alcance.

Prueba HTTP real con la clave productiva: primer evento accepted/duplicate:false; repetición del mismo evento accepted/duplicate:true sin otro envío; destinatario desconocido rechazado; firma incorrecta rechazada. Gmail Inbox confirmó un correo «[PRUEBA INNOVA API] Innova · Nueva tarea asignada» a17:47Europe/Madrid. Es una tarjeta ficticia, no una tarea creada.50tests locales aprobados; health conserva acceso/password-v1 y transactional-v1, sesión falsa rechazada. El campo testOnly procede solo del padrón privado; el request no puede habilitarlo.

Pendiente del dueño del portal: adaptar/conectar backend y usar el mismo reciboQA para verificar sin otro envío. Mantener detenida la cola real e histórica. Antes de destinatarios reales hace falta padrón UUID→correo/nombreactivo validado/autorizado. No inferir esta ampliación a partir de la autorización inicialQA.

Rollback inmediato: TASK_MAIL_CONFIG.enabled=false conservando clave/padrón; para retirar código nuevo, seleccionar versión7 del mismo endpoint. La versión9 precedente documentada abajo es histórica y cerrada por defecto solo cuando falta/desactiva la configuración; al retroceder a9 hay que desactivar también la propiedad. No borrar cuentas/selecciones/registros ni cambiar claves deBoutique.


Estado inicial confirmado: Apps Script v7, live/password-v1/transactional-v1/enabled, cuenta ejecutora autorizada. Este contrato añade una acción independiente al mismo endpoint público existente; no usar forgot/reset para tarjetas. No editar el portal desde este checkout.

## Petición backend a backend

POST al endpoint de producción ya definido en verified-access/config.js, Content-Type: text/plain;charset=utf-8, sin cookies. Límite del sobre 12000 caracteres. Cuerpo JSON:

```json
{"action":"task-assignment.send","keyId":"innova-analysis-v1","sentAt":0,"nonce":"UUID","payload":"JSON.stringify(payload)","signature":"HMAC_SHA256_HEX"}
```

Payload exacto: `{eventId,taskId,recipientId,title,brandId?,project?}`. Los IDs son UUID; eventId = revision durable de task_assignment_mail. title1–200, project opcional1–80, sin controles. NO to/email, asunto, HTML, contraseña, token, body, actor o URL arbitraria. Se resuelve recipientId en un padrón privado validado; si falta o no está activo, no se envía. El nombre asignado procede del padrón. Enlace generado por servidor: origen HTTPS del portal autorizado + `/admin?task=UUID[&brand=UUID]`.

Firma sobre UTF8 de la cadena EXACTA (LF):

```text
innova-task-v1
<keyId>
<sentAt decimal en ms>
<nonce>
<payload literal>
```

HMAC-SHA256 usa los32bytes de secretHex decodificados desdehex, NO sus64caracteresUTF8. Firma hex minúscula64. sentAt integer epochms dentro de±300000ms. nonceUUID nuevo por intento; no contiene credenciales. payload se serializa una vez y se firma/transmite idéntico. La clave es propia de este envío, nunca AUTH_SECRET ni sesiones de Boutique. Mantenerla exclusivamente en servidor/propiedad privada; ningún VITE_, bundle, localStorage, URL o chat.

## Respuestas y reintentos

JSON, interpretar cuerpo incluso en HTTP200 (ContentService). Aceptado: `{ok:true,result:{eventId,status:"accepted",duplicate:false}}`. Recibo repetido idéntico devuelve accepted/duplicate:true sin enviar. Aceptación MailApp no equivale a recepción.

Error: `{ok:false,error,retrySafe,retryAfter?}`. unauthorized, invalid_request, recipient_not_allowed, idempotency_conflict: terminal, revisar configuración/datos. task_mail_disabled: bloqueado hasta conexión privada. quota_exceeded: retrySafe:true, retryAfter60. unconfirmed: retrySafe:false, revisión humana; nunca generarotroeventId para forzar envío. unavailable: resultado no confirmado, revisión. No registrar petición completa, firma o clave.

Timeout recomendado60s, bloqueo del servidor15s. Tras timeout/red/JSONinválido puede consultar/repetir el MISMOeventId y payload, nonce y firma nuevos, después de60s y revalidar el asignado actual. El servidor guarda sending antes de llamarMailApp: accepted retorna recibo; sending/unconfirmed nunca reenvían automáticamente. MailApp no permite exactamenteunaentrega; se garantiza como máximo un intento por eventId. Si el mismoeventId contiene otro payload, conflicto.

Portal conserva su cola60s, revalidación de asignado activo y cancelación de obsoletos. Su dueño debe añadir recipientId al adapter; no limitarse a person.email. No enviar avisos acumulados/históricos automáticamente al conectar: revisar los pendientes vigentes antes de liberar cola.

## Configuración privada y activación

Apps Script ScriptProperties: `TASK_MAIL_CONFIG` JSON con `{enabled,keyId,secretHex,origin,recipients}`. origin fijo `https://actual-mediumseagreen-dotterel-53.hostingersite.com`. recipients es mapa UUID→`{email,name,active:true}` de administradores propios validados, suministrado fuera del request. Clave de32bytes aleatorios en medio privado compartido con el dueño de portal. No se crea hasta completar la confirmación de acceso requerida por la plataforma. Sin configuración válida, cierre seguro.

Portal recomendado: TASK_MAIL_ENDPOINT, TASK_MAIL_KEY_ID, TASK_MAIL_SECRET_HEX en configuraciónprivadadeservidor. Dueñoportal aplica su adapter y almacena valores; este encargo no escribe suproyecto/Hostinger.

Se reutiliza MailApp del remitente existente, nombre Innova Boutique, Reply-To público confirmado info@innova-eyewear.com. To solo un destinatario de padrón; sin cc/bcc/alias nuevos. Límite20avisos/día y5porpersona/día, dentro del presupuesto compartido80/día y cuota real deMailApp. Registro mínimo en limits, prefijo task-mail-, sin títulos/correos/tokens. No migración ni borrado de cuentas/selecciones.

Rollback: elegir versión7 del mismo deployment; conservar propiedades/datos, desactivar TASK_MAIL_CONFIG.enabled sin tocar ACCESS_ENABLED. Código del portal y su despliegue son responsabilidad de su dueño.


## Ejemplo Node del firmante (solo backend)

```js
import { createHmac, randomUUID } from 'node:crypto';
const payload = JSON.stringify({ eventId: revision, taskId, recipientId, title, ...(brandId ? {brandId} : {}), ...(project ? {project} : {}) });
const request = {action:'task-assignment.send',keyId:process.env.TASK_MAIL_KEY_ID,sentAt:Date.now(),nonce:randomUUID(),payload};
request.signature = createHmac('sha256',Buffer.from(process.env.TASK_MAIL_SECRET_HEX,'hex'))
 .update(['innova-task-v1',request.keyId,String(request.sentAt),request.nonce,payload].join('\n'),'utf8').digest('hex');
const response = await fetch(process.env.TASK_MAIL_ENDPOINT, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(request),redirect:'follow',signal:AbortSignal.timeout(60000)});
const result = await response.json();
// Marcar sent solo si result.ok y result.result.status==='accepted'.
// Errores/red/timeout sin recibo: mantener revisión; consultar mismo eventId/payload.
```

La firma y el payload no son una contraseña del usuario. Aun así no deben registrarse: la firma es un comprobante de autorización con vigencia corta. El endpoint público sin parámetros autenticados se encuentra en verified-access/config.js; no adjuntar claves a su URL.

Estado QA18dic: cuota real inicial100 destinatarios disponibles. Prueba propia única aceptada y repetición deduplicada; cuota99. Recibida en Inbox del titular a17:28Europe/Madrid, asunto «[PRUEBA INNOVA 20261218] Innova · Nueva tarea asignada». From y Reply-To contrastados. La clave de esta prueba fue efímera en memoria del editor, nunca guardada en propiedades ni en un despliegue. Helpers temporales retirados; QA v8 usa únicamente fixture sinsecreto y .invalid. Activación de producción pendiente de clave privada compartida/padrón.


## Antecedente: publicación18dic17:33Europe/Madrid (sustituido por activaciónQA anterior)

Producción actualizada a versión9, mismaURL/permisos/propiedades/libros. Interfaz task-mail-v1 publicada y cerrada por falta de TASK_MAIL_CONFIG: POST task-assignment.send devuelve task_mail_disabled. Health conserva live/password-v1/transactional-v1/enabled:true; tokenfalso y accesoantiguo rechazados. QA v8 sigue fijada a capture. Código del editor releído y comparado exactamente con el bundlelimpio; helpersdeenvioreal ausentes.

La clave persistente no está creada. Hay una confirmación humana puntual pendiente por la creación de acceso persistente nuevo; no es una nueva aprobación genérica del desarrollo. La activación propuesta inicialmente permite solo el buzón propio ya autorizado. Para producción con el equipo hace falta el padrónUUID→correo/nombreactivo validado por el dueño del portal, fuera de requests/logs/chats públicos. No configurar destinatarios a partir de un correo libre de la petición. El dueño del portal aún debe adaptar sendTask y sus variables privadas. No se afirma integración extremoaextremo del portal ni envío de tarjetas reales.
