# Estado del desarrollo y limitaciones

Esta edición es una **base integral funcional de código** para pruebas y configuración en Supabase. No significa que todos los servicios externos hayan sido homologados ni que exista aprobación de producción.

| Área | Entregado en este ZIP | Requiere intervención/verificación |
| --- | --- | --- |
| Sitio existente, Home administrable, rutas preset | Conservado y ampliado | Pruebas de regresión con tus datos |
| Textos públicos de Eventos, Experiencias, Jardín, Contacto | Editor por secciones en español | Completar contenido institucional final |
| Footer | Datos de configuración del sitio | Contenido institucional final |
| Acceso unificado, perfil público y panel | Pantalla `/cuenta` con redirección por rol; dashboard con menú lateral | Validar Auth, correo, permisos, SMTP y UX con cuentas reales |
| Reservas/cupo/folio | RPC SQL con bloqueo por evento; Angular conectado | Ejecutar SQL, probar concurrencia y RLS |
| Ticket/QR de entrada | Vista de ticket y comprobación administrativa de uso único | Pruebas con tickets físicos, impresiones y estados |
| Clip | Funciones Edge, persistencia y transición segura de pagos | Credenciales, homologación, conciliación, devoluciones y pruebas reales |
| Perplexity | Widget y adaptador servidor desactivados | API/modelo vigente, credenciales, límites y pruebas |
| Fichas botánicas | CRUD, URL permanente por slug y QR descargable | Datos botánicos y fotos finales, validar rotulación |
| Videos | Enlaces externos YouTube/Vimeo administrables | No hay almacenamiento propio ni transcodificación de videos |
| Opiniones | Envío desde cuenta y moderación admin | No se exige todavía reserva efectivamente utilizada para opinar |
| Idioma del sitio | Español único; sin selector ni editor de traducciones | Las columnas históricas `idioma` permanecen por compatibilidad; no se consultan registros ingleses |
| Edición del Admin | Configuración global, banners y encabezados de páginas | Todavía hay textos visuales fijos en componentes; no es un CMS universal |
| Notificaciones | Correos de Auth mediante Supabase | Correos de compra/reserva/ticket no implementados |
| Producción | Reglas RLS y flujo seguro propuestos | Auditoría operativa y pruebas en infraestructura real |

## Decisiones técnicas

- No sobrescribir las tablas de eventos/experiencias/colecciones ya utilizadas.
- No introducir claves de servicios externos en Angular.
- No emitir QR de acceso hasta que la reserva esté confirmada y el pago sea `pagado` o `no_requerido`.
- No considerar el retorno del navegador desde Clip como comprobante de pago.
- No permitir inserciones de reservas públicas fuera de la función de control de cupo.

## Pendientes con mayor prioridad antes de operar comercialmente

1. Ejecutar SQL en entorno de prueba, comparar esquema real y revisar políticas de todas las tablas antiguas y nuevas.
2. Probar `npm install`, `npm run build` y navegación real del navegador.
3. Completar datos y contenidos institucionales, permisos de imágenes y SMTP.
4. Validar escenarios de reservas: simultaneidad, cancelación, vencimiento, acceso QR y revocación.
5. Homologar Clip/Perplexity con credenciales de sus proveedores, sin activar antes de probar cada caso.
6. Realizar pruebas completas de seguridad, accesibilidad, móvil, rendimiento y respaldo/restauración.
