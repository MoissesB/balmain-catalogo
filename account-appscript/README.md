# Innova — acceso por Apps Script: implementación y evidencia

## Extensión de avisos de asignación — 18-12-2026

Contrato backend a backend: [TASK-MAIL-CONTRACT.md](TASK-MAIL-CONTRACT.md). La acción `task-assignment.send` es independiente de `forgot`/`reset` y de las identidades de Boutique. Reutiliza el mismo MailApp, remitente y entrega HTML/texto. Firma HMAC con clave propia, ventana de cinco minutos, destinatarios resueltos mediante padrón privado, URL construida solo para el portal autorizado. No admite destinatario, HTML ni URL libres. Sin `TASK_MAIL_CONFIG` válido, queda cerrada antes de abrir el almacenamiento privado.

Recibos durables mínimos en `limits`, estado `sending` antes del proveedor y `accepted` después. La repetición exacta del evento devuelve recibo; conflicto de contenido o resultado incierto requieren revisión. No se repiten resultados ambiguos. Presupuesto de20avisos/día, cinco por destinatario, dentro del presupuesto compartido80 y cuota real de MailApp. Ningún cambio a datos de clientes o al núcleo de acceso.

49 pruebas locales aprobadas, incluidas las38 anteriores. Google QA v8 capture: firma real Node/Google compatible, primera captura, repetición sin duplicar, conflicto, firma inválida, destinatario desconocido rechazados. Regresión de signup/bienvenida/login/forgot/reset de un uso/revocación/login/logout con identidad `.invalid` aprobada. Prueba real única al buzón propio ya autorizado: aceptada, recibo repetido sin envío, cuota100→99; recibida en Inbox18dic17:28Europe/Madrid. Helper de prueba solo en editor y retirado antes de publicar. No se crearon tarjetas reales ni se hicieron envíos a terceros.

Activación QA autorizada18dic: clave propia32bytes en carpeta local restringida y propiedad TASK_MAIL_CONFIG; remitente existente, una sola entrada de buzón propio marcado testOnly. Producción v10 publicada18dic17:43, mismoendpoint. HTTP firmado aceptado y recibo deduplicado, firma errónea y destinatario desconocido rechazados. Un correo API de prueba recibido en Inbox17:47.50tests aprobados y acceso activo revalidado. No quedan aprobaciones de esta clave pendientes. Faltan adapter del dueño del portal y padrónreal validado para ampliar destinatarios; cola real/histórica sigue cerrada. Ejemplo sin credenciales: [task-mail-config.example.json](task-mail-config.example.json). Rollback: desactivar TASK_MAIL_CONFIG o volver a v7, sin borrar datos ni alterar autenticación deBoutique. Los estados v9pendiente del contrato son antecedentes fechados.

## Correos transaccionales — 14-12-2026

Este apartado actualiza los estados históricos de más abajo. El acceso sigue siendo correo y contraseña; el registro nuevo envía ahora bienvenida y «Olvidé mi contraseña» solicita recuperación. Login, completar perfil y guardar selección no envían bienvenida. No hay campaña ni envío retroactivo a cuentas existentes.

`EmailTemplates.js` genera HTML y texto alternativo en ES/EN/FR con logo propio, estructura de tablas de 600px, estilos esenciales inline, botón y URL alternativa. From real: cuenta ejecutora autorizada de Google, con nombre Innova Boutique; Reply-To: `info@innova-eyewear.com`, publicado en el portal. No se configura un From de dominio sin alias autorizado.

La cuenta se persiste antes de enviar bienvenida. Un recibo de registro ligado a la identidad y contraseña permite repetir una solicitud cuya respuesta se perdió sin sobrescribir datos. El estado de envío se guarda antes de MailApp: se intenta como máximo una vez. No se reenvía automáticamente un resultado ambiguo, porque MailApp no ofrece clave de idempotencia. Si falla el correo, la cuenta sigue válida y la interfaz comunica que no pudo confirmar el envío. El presupuesto compartido limita a 80 intentos diarios y consulta la cuota real; mantiene los límites anteriores de recuperación y respuestas equivalentes para direcciones conocidas y desconocidas.

Recuperación conserva enlace HTTPS oficial en fragmento, diez minutos, un uso, límites y revocación de sesiones tras cambiar contraseña. Ninguna contraseña o dato de perfil se inserta en los correos. Sin tracking ni adjuntos.

Validación: 38 pruebas Node; integración real Google QA v6 capture con identidades `.invalid` (registro, repetición sin duplicar correo, login, recuperación, cambio de contraseña, perfil propio y logout). Se añadió después la comprobación previa del presupuesto compartido para conservar la neutralidad también al agotarse, cubierta por prueba adicional. Plantillas legibles a 320px y escritorio en Edge, sin desbordamiento, seis combinaciones idioma/propósito. El comportamiento de aviso por fallo de bienvenida se comprobó en una simulación local.

Dos muestras de diseño se enviaron exclusivamente al buzón propio ya autorizado el 14-12-2026 a las 12:00 Europe/Madrid. MailApp aceptó ambas y Gmail mostró ambas en Inbox, con asuntos prefijados «PRUEBA INNOVA 20261214». Se verificó From Innova Boutique / cuenta titular y Reply-To público. Son muestras claramente rotuladas: no crean cuenta y el enlace de recuperación es ficticio. La función temporal de envío fue retirada del editor antes de publicar. No se enviaron pruebas a clientes. Gmail confirmó recepción de las muestras; no se afirma recepción universal ni prueba de Outlook.

Previews públicos previstos: https://innova-boutique.com/review/emails/ (ES/EN/FR, enlaces ficticios rotulados). Se publican solo archivos rastreados; `_qa-*` queda fuera. La versión y ejecución definitivas se registran en la entrega al cerrar. Rollback: commit anterior `30c3980` para frontend y versión 5 del mismo despliegue de Apps Script para API, sin cambiar URL, propiedades ni datos. No revertir versiones QA a producción.

Estado del 12-12-2026: el titular confirmó publicar correo y contraseña. API de producción actualizada a versión 5, conservando URL, secreto privado y almacenamiento. El frontend de este cambio se publica mediante el flujo existente main/Pages; la ejecución y las comprobaciones públicas se comunican en el resultado de publicación.
No se han importado, modificado ni eliminado perfiles, pedidos, selecciones o documentos existentes. El acceso antiguo sigue deshabilitado.

## Google: configurado y probado

Proyecto de la cuenta autorizada `instagraminnova2025@gmail.com`:
https://script.google.com/u/4/home/projects/1GBtK8Pp5glGYmdt6wfjwTbOBpzZuf-LkficSvTjhskA7ms0UprECfGiX/edit

El titular completó la autorización. La inicialización terminó a las 17:05, creando un libro nuevo privado y manteniendo `ACCESS_ENABLED=false`.
Después se creó otro libro exclusivo de QA, con secreto independiente y modo `capture`: admite solo identidades `.invalid` y captura los envíos en memoria. No se consultaron datos reales ni se envió ningún correo.

Despliegue restringido **Solo yo**, versión 1 (17:16):
https://script.google.com/macros/s/AKfycbw1bI7QoUlO2d6kz-c4w6l6dRjVv7I6HNak7zv_eRRciUXNpvv6xbkXpC6zu4IFa-ll/exec

La comprobación capturada terminó correctamente a las 17:17 dentro de Google: almacenamiento real de QA, código, enlace de un solo uso, última selección, rechazo de token falso, datos propios para PDF y revocación. Ningún correo enviado.
El borrador final guardado en el editor oculta las funciones administrativas con sufijo `_`. El despliegue v1 restringido conserva sus nombres de preparación originales; **no cambiar esa versión a pública**.

## Pruebas locales

`node --test account-appscript/access.test.cjs verified-access/sync.test.cjs verified-access/transport.test.cjs`

19 pruebas pasan: correo sin verificar no recupera datos; código/enlace de un solo uso, 10 minutos, 5 intentos, límites; aislamiento entre cuentas; sesión revocada/caducada; una selección; dos dispositivos; cambios simultáneos; red caída; repetición de escritura y recarga tras respuesta perdida sin duplicar cantidades. Las fotos y referencias de las variantes se conservan al sincronizar.

El navegador local se probó con el mismo núcleo y un transporte simulado local, identidades ficticias y envíos capturados. Esto no demuestra conectividad entre el navegador y la webapp de Google. Se verificaron registro, código, recuperación, estado/correo/cierre de sesión, ES/EN/FR y botón junto a selección. A 390×844 no hubo desplazamiento horizontal; escritorio se comprobó a 1440×900. La prueba de posición corresponde al portal; falta comprobar todas las barras de las marcas.

PDF real generado por el botón con datos ficticios propios, LORD-GR y ANTIBES 4083-6130. Se exportó, abrió y renderizó; las dos fotos y referencias aparecen completas, con los datos propios ficticios (una página, siete imágenes). Los campos completos se solicitan solo al pulsar descargar y no se guardan en HTML público ni en la selección sincronizada.

Artefacto final de QA, solo datos ficticios:
`C:\Users\moiss\AppData\Local\Temp\browser-use\exports\8c8e5b10-f352-45b2-be33-aaeab91df5a4.pdf`

## Conexión real y candidato final (12-12-2026)

Se creó una versión **2**, independiente e inmutable, de QA: build `capture`, solo identidades `.invalid`, secreto y libro de prueba separados, correos capturados. Sus funciones administrativas llevan sufijo `_` y no se exponen a `google.script.run`. No convertir este despliegue en producción.

La navegación directa de Edge con varias cuentas sigue redirigiendo al índice `/u/4/` y mostrando el error de Drive. Se comprobó que la API pública responde correctamente sin cookies. El transporte final usa POST simple `text/plain`, CORS de ContentService, `credentials:omit`, sin referrer y con tiempo máximo; la autenticación de Innova usa únicamente el token de su propia sesión verificada. No se cerraron cuentas de Google ni se modificaron sus sesiones.

La prueba completa desde Edge contra Google real terminó PASS: solicitud con envío capturado, código, rechazo del enlace consumido, segunda sesión mediante enlace, última selección compartida, perfil ficticio propio en descarga explícita y revocación. Ningún correo real enviado. Se verificó además el formulario real de registro y su ventanita final con solo estado, correo propio y cierre de sesión.

Se comprobó la colocación de cuenta junto a selección, sin duplicados, en las cinco marcas: escritorio y móvil de 320px sin desbordamiento de la barra. El icono en móvil conserva el nombre accesible. Se corrigió antes de publicar un bucle del observador visual. No se modificaron los logos ni su navegación. Las pruebas corresponden al checkout local con API Google QA; no demuestran publicación de producción.

El código candidato de producción quedó guardado en el editor, build `live`, con activación global todavía **false**. Configuración de frontend **disabled**, sin endpoint. La activación, el secreto de producción, un despliegue live separado, la conexión del portal y una única prueba al titular quedan pendientes de la confirmación exigida por el navegador al crear acceso público a cuentas. No se utilizará el endpoint de QA en el portal.

Pendiente de lanzamiento:

- Activar un despliegue live separado con secreto independiente y retorno `https://innova-boutique.com/access/`.
- Comprobar envío real únicamente a la cuenta titular si se confirma; ningún correo a terceros ni credenciales de clientes.
- Publicar los archivos verificados por el flujo existente de main/Pages y comprobar assets y API públicos.
- La capacidad de Gmail personal y Sheets necesita dimensionamiento si crece el uso: límite configurado de 80 solicitudes de correo globales/día. No se han borrado registros para resolver retención.

Los archivos `_qa-*` y los PDFs ficticios siguen excluidos de los commits y de la publicación. No se importaron ni borraron registros o selecciones antiguos.

## Diseño

Sesiones de 30 días revocables por dispositivo. Hashes HMAC y secreto privado; ningún token en logs, repositorio o URL de la API. El enlace usa un fragmento, que `/access/` retira antes de cargar recursos, y requiere confirmación explícita. Una sola selección con revisiones y recibos de escritura por dispositivo, sin historial visible ni botones de guardado/sincronización. La recuperación local conserva selecciones anteriores al cambiar de cuenta; no se suben borradores de otra identidad.

No se usa GmailApp ni se lee Gmail. Gmail personal publica una cuota de 100 destinatarios diarios; el servicio limita a 80 solicitudes globales/día y consulta la cuota restante. Requiere dimensionamiento antes de producción.

Referencias oficiales:

- https://developers.google.com/apps-script/guides/support/troubleshooting
- https://developers.google.com/apps-script/guides/html/communication
- https://developers.google.com/apps-script/reference/utilities/utilities
- https://docs.oracle.com/javase/8/docs/api/java/util/UUID.html#randomUUID--
- https://developers.google.com/apps-script/reference/mail/mail-app
- https://developers.google.com/apps-script/guides/services/quotas
## Activación autorizada (12-12-2026)

El titular confirmó activar API pública, conectar y publicar el portal y enviar una única prueba a su propia cuenta. Backend desplegado desde Edge, versión 3, build live, con secreto independiente en propiedades privadas y almacenamiento de producción nuevo. Las funciones administrativas no forman parte del API público. Las versiones QA están fijadas a capture y no cambian de entorno al activar producción.

Endpoint de producción:
https://script.google.com/macros/s/AKfycby35lyX_J46eVsESorraFqFBWEwPDGAN4WR88w6aBXzmKI3DvskHyjaS7KLDWU_EcmJ/exec

El GET de estado confirma live/enabled; una sesión sintética es rechazada. Frontend conectado a este endpoint. Publicación Pages y envío/recepción del correo: comprobar el resultado del despliegue y de la acción explícita en la web antes de darlos por completados.

## Cambio a correo y contraseña — evidencia de validación

- Botón inferior «Iniciar sesión», junto a selección, texto visible también en móvil. Diálogo con opciones «Iniciar sesión» y «Registrarse».
- Registro completo y contraseña. Login con correo y contraseña. Ninguno envía correo.
- «Olvidé mi contraseña» es la única acción que solicita correo: enlace de un solo uso, 10 minutos, para elegir una contraseña nueva. No inicia sesión automáticamente.
- Solicitud de recuperación genérica; no confirma si existe una cuenta. Registro duplicado nunca reclama ni sobrescribe una cuenta anterior.
- Las cuentas de la versión anterior conservan los datos y la última selección. Al usar recuperación pueden establecer contraseña. No se asigna ni cambia ninguna contraseña real durante la actualización.
- Recuperar una contraseña revoca las sesiones anteriores mediante una versión de credencial; no borra filas, perfiles ni selecciones. Los enlaces anteriores de inicio de sesión dejan de funcionar al actualizar la API.
- Contraseñas de 15 a 128 caracteres, frases y Unicode permitidos. PBKDF2-HMAC-SHA256, 600000 iteraciones, salt aleatorio de 256 bits y HMAC con secreto privado del servidor. Nunca se almacenan contraseñas en texto ni se incluyen en selección, PDF, correos o logs.
- Biblioteca @noble/hashes 2.5.0, fijada y descargada del registro oficial npm; integridad SHA512 comprobada. Bundle generado con esbuild 0.28.2, formato iife, global InnovaPasswordCrypto, platform neutral, target es2020. Licencia MIT adjunta. Solo se exportan pbkdf2 y sha256.
- 25 pruebas pasan, incluida comparación de PBKDF2 real con Node para Unicode; las pruebas de comportamiento inyectan una función rápida y no se usan como prueba criptográfica.
- QA Google real v4, separado de producción: registros ficticios .invalid, correo capturado, signup/login/reset/perfil propio/logout PASS. Latencias observadas 3–8 segundos. Ningún correo real enviado en esta fase.
- Edge: registro, inicio, cierre y recuperación ficticios contra Google; cinco barras y portada comprobadas a 320px y 1440px, sin desbordamiento ni duplicado. Página de recuperación limpia el fragmento antes de cargar recursos. ES/EN/FR conservados.

El titular autorizó el corte y la conservación de datos y selecciones. Se actualizó la implementación de producción existente de v3 a v5, con URL y propiedades privadas conservadas. QA v4 sigue fijada a capture. No se recreó storage, no se borraron ni modificaron perfiles o selecciones reales, no se cambiaron contraseñas de usuarios y no se envió ningún correo adicional. El GET confirma auth=password-v1; las acciones anteriores request/verify y una sesión falsa son rechazadas. Las cuentas anteriores pueden establecer contraseña únicamente mediante recuperación explícita.

Referencias de diseño:
https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html
https://github.com/paulmillr/noble-hashes
