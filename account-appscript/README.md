# Innova — acceso verificado por Apps Script (borrador aislado)

Proyecto creado el 11-12-2026 en Edge con `instagraminnova2025@gmail.com`:
https://script.google.com/u/4/home/projects/1GBtK8Pp5glGYmdt6wfjwTbOBpzZuf-LkficSvTjhskA7ms0UprECfGiX/edit

`AccessCore.js` y `GoogleAdapter.gs` son un nuevo servicio. No importan perfiles,
sesiones, documentos ni selecciones del acceso antiguo. La web pública continúa
con ese acceso deshabilitado. No se han enviado correos ni creado almacenamiento
de clientes para este borrador.

El núcleo y el adaptador se guardaron juntos en `Código.gs`; Google mostró
«Guardado en Drive» y reconoció `doGet`, `doPost` e
`initializePrivateStorage`. Al pulsar ejecutar y «Revisar permisos», Google
mostró «Demuestra que eres tú» para la cuenta indicada e informó de que el
teléfono de recuperación cambió recientemente. No se solicitó ni introdujo un
código, no se concedieron permisos, no se creó el libro y no se desplegó el
servicio. La pestaña de verificación quedó abierta en Edge para el titular.

## Comprobación reproducible

`node --test account-appscript/access.test.cjs`

Los datos son ficticios (`example.invalid`). Se capturan los envíos en memoria.
Se comprueban enlace/código alternativos de un solo uso, 10 minutos de caducidad,
5 intentos, limitación de solicitudes, revocación y caducidad de sesiones,
aislamiento entre dos cuentas, dos dispositivos, una única selección y conflictos
de revisión. El perfil completo solo se devuelve por `exportProfile` con descarga
explícita. `active` devuelve correo, estado y selección sin datos del registro.

## Pendiente antes de habilitar o publicar

1. Revisión y autorización de Google para enviar correo con MailApp y utilizar
   una hoja privada nueva con SpreadsheetApp. No se requiere leer Gmail.
2. Ejecutar `initializePrivateStorage` una vez. Se crea exclusivamente un libro
   nuevo y no se cambia ningún documento existente. El acceso sigue cerrado.
3. Provisionar `AUTH_SECRET`: 32 bytes de generador criptográfico seguro,
   expresados en 64 caracteres hexadecimales, en propiedades del script.
   No incluirlo en código, repositorio, URL, correo ni capturas.
4. Construir y comprobar la página `/access/`, el transporte de la web a Apps
   Script y el cliente de sincronización automática. `LOGIN_RETURN_URL` solo
   admite `https://innova-boutique.com/access/`; esa página aún no existe.
   El enlace lleva el secreto en el fragmento y requiere confirmación explícita
   antes de verificar; una apertura automática por un escáner no debe consumirlo.
5. Interfaz ES/EN/FR: registro y verificación; tras entrar, solo estado, correo
   propio y cerrar sesión. Una sola selección, sincronización automática con
   revisiones e identificador de mutación; sin historial ni controles manuales.
   Conservar cambios locales ante red caída o conflicto y resolverlo sin pérdida
   silenciosa antes de reintentar. No marcar el servicio listo antes de esto.
6. Despliegue de prueba restringido, prueba Google real con envío capturado y
   dos dispositivos ficticios. La prueba local no demuestra permisos, envío,
   transporte entre orígenes, cuotas ni sincronización en navegadores reales.
7. Solicitar confirmación en el momento de conceder permisos o exponer el servicio
   público. Solo después de comprobar el flujo completo se puede configurar
   `ACCESS_ENABLED=true` y conectar el portal en un despliegue revisado.

Las tablas nuevas almacenan perfil, última selección, sesiones y desafíos de
autenticación; no hay historial de selecciones ni PDFs almacenados. Los desafíos
y sesiones caducados necesitan mantenimiento de retención antes del lanzamiento.
La cuenta Gmail personal tiene una cuota publicada de 100 destinatarios diarios;
el servicio reserva margen con un máximo propio de 80 solicitudes diarias y
consulta la cuota restante de MailApp. El límite es global, no por cliente.

Referencias oficiales:
- https://developers.google.com/apps-script/guides/web
- https://developers.google.com/apps-script/reference/mail/mail-app
- https://developers.google.com/apps-script/guides/services/quotas
- https://developers.google.com/apps-script/guides/support/troubleshooting
