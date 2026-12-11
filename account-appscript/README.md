# Innova — acceso por Apps Script: borrador y evidencia

Estado comprobado el 12-12-2026. El acceso nuevo **no está publicado ni activado**.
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
