# Teya · Solicitudes escolares v13.5

Base: v13.4. Ajustes sin cambios de base de datos:

- Confirmación pública: contraste suficiente sobre panel blanco, folio claramente visible y botón verde.
- Administración: los controles Estado y Nota interna se alinean desde sus etiquetas; guardar permanece en la fila.
- Documento privado: descarga directa usando `storage.download` con la sesión del administrador y políticas existentes; no crea una pestaña `about:blank`. Compatible con PDF y DOCX. El nombre descargado incluye el folio.

Verificar en navegador al 100 %, con pruebas de PDF y DOCX, `npm run build` y control de permisos RLS.
