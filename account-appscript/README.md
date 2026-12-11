# Innova — acceso por Apps Script: borrador y evidencia

Estado comprobado el 11-12-2026. El acceso nuevo **no está publicado ni activado**.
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

`node --test account-appscript/access.test.cjs verified-access/sync.test.cjs`

16 pruebas pasan: correo sin verificar no recupera datos; código/enlace de un solo uso, 10 minutos, 5 intentos, límites; aislamiento entre cuentas; sesión revocada/caducada; una selección; dos dispositivos; cambios simultáneos; red caída; repetición de escritura y recarga tras respuesta perdida sin duplicar cantidades. Las fotos y referencias de las variantes se conservan al sincronizar.

El navegador local se probó con el mismo núcleo y un transporte simulado local, identidades ficticias y envíos capturados. Esto no demuestra conectividad entre el navegador y la webapp de Google. Se verificaron registro, código, recuperación, estado/correo/cierre de sesión, ES/EN/FR y botón junto a selección. A 390×844 no hubo desplazamiento horizontal; escritorio se comprobó a 1440×900. La prueba de posición corresponde al portal; falta comprobar todas las barras de las marcas.

PDF real generado por el botón con datos ficticios propios, LORD-GR y ANTIBES 4083-6130. Se exportó, abrió y renderizó; las dos fotos y referencias aparecen completas, con los datos propios ficticios (una página, siete imágenes). Los campos completos se solicitan solo al pulsar descargar y no se guardan en HTML público ni en la selección sincronizada.

Artefacto final de QA, solo datos ficticios:
`C:\Users\moiss\AppData\Local\Temp\browser-use\exports\8c8e5b10-f352-45b2-be33-aaeab91df5a4.pdf`

## Bloqueo y pasos anteriores al lanzamiento

El editor funciona, pero los enlaces oficiales de la webapp privada y de prueba en Edge muestran «No se pudo abrir el archivo en este momento». No hubo un rechazo de permisos nuevo. Hay varias cuentas abiertas. La documentación de Google identifica problemas con varias sesiones; la causa concreta aún requiere comprobar el enlace en una sesión de Edge con solo la cuenta autorizada.

No se cambió la publicación a pública para sortear este fallo ni se tocaron sesiones/recuperación del navegador. Se necesita esa sesión legítima para cerrar la prueba de transporte real, confirmar el origen/jerarquía del iframe de Google y comprobar dos navegadores/dispositivos reales. No dar esa prueba por aprobada usando el transporte simulado.

Antes de producción también falta:

- Comprobar la barra de cuenta en todas las marcas.
- Desplegar la versión final con funciones administrativas privadas.
- Configurar un secreto de producción distinto, URL de retorno `/access/`, modo live y endpoint estable; no usar secretos de QA.
- Comprobar enlace explícito y entrega real al remitente autorizado si el titular autoriza esa prueba; no enviar pruebas a terceros.
- Resolver retención de desafíos/sesiones caducados y medir cuotas/rendimiento de Sheets. No borrar registros existentes.
- Confirmar en el momento la exposición pública de la nueva API; publicar el portal solo tras validar el flujo completo.

`verified-access/config.js` queda desactivado y sin endpoint. Ni el prototipo local, ni los archivos `_qa-*`, ni los PDFs ficticios se incluyeron en main ni en un despliegue público. Los archivos `_qa-*` son material local sin seguimiento.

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