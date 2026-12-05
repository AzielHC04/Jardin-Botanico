# Teya · v15.3 — Unificación de encabezados públicos

Base: v15.2 aprobada. Cambio exclusivamente de presentación de los seis encabezados y del carrusel del Home.

## Alcance

- Home: los banners administrables conservan sus imágenes, títulos, descripciones, enlaces, indicadores, flechas, pausa manual y rotación automática de 5 segundos.
- Eventos, Experiencias, Jardín, Visitas escolares y Contacto: se conserva el origen administrable de las imágenes y todos los botones/rutas existentes.
- Estilos centralizados en `src/styles.css`, bajo las clases `teya-hero` y `teya-hero--<pagina>`; no modifican editores, fichas ni galerías.
- Degradados de alto contraste en la zona de lectura y más transparencia sobre la mitad de la fotografía libre de texto. Variante vertical para móvil, título Playfair Display y botones Nunito Sans.
- Controles del carrusel del Home tratados como elementos discretos e independientes, sin barra de herramientas grande.

## Verificación antes de producción

1. Ejecutar `npm run build` (dependencias no disponibles en el entorno de preparación).
2. Comprobar cada encabezado en desktop y móvil, particularmente fotografías con zonas muy blancas, oscuras o detalles importantes próximos a los bordes.
3. Probar todos los enlaces, los scrolls hacia secciones y cada banner administrable; comprobar pausa, anterior/siguiente y cinco segundos.
4. Verificar el contraste cuando el administrador sustituye las fotografías. Las fotos y el texto pueden variar arbitrariamente y una auditoría WCAG formal requiere pruebas con esas imágenes reales.
5. Confirmar que `prefers-reduced-motion` conserva el comportamiento accesible previo del carrusel.

No requiere migraciones Supabase y no modifica sus datos.
