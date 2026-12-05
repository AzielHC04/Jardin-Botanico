# Visitas escolares — v13.2

Se hizo visible el botón **Descargar formato (.docx)** en el apartado **Organiza una visita escolar**, antes del formulario. Ya no está oculto dentro de un desplegable ni requiere iniciar sesión para descargarlo.

El archivo es el mismo documento existente: `public/docs/visitas-escolares/requerimientos-visitas-escolares.docx`, con datos generales, logística y firma de responsabilidad. Se conserva la posibilidad de adjuntarlo opcionalmente al formulario digital (con sesión iniciada).

Se eliminó la presentación duplicada del enlace al final de la sección. No hay cambios en Supabase ni en la migración v13.

Comprobar con `npm run build` y, en navegador, la descarga con y sin iniciar sesión, además de la carga del documento cumplimentado.
