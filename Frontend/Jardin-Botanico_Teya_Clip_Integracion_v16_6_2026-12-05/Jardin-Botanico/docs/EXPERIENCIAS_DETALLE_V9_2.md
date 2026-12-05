# Teya — Ficha individual de Experiencias v9.2

## Alcance
- Hero de altura moderada, contenido editorial y orientación para visitantes.
- Galería con diseño responsive, visor accesible, controles de teclado y retorno del foco.
- Videos y opiniones extraídos del visor y situados en secciones permanentes de la página.
- CSS de la ficha reemplazado por reglas compactas; el estilo de los componentes compartidos se restringe a esta ficha desde `src/styles.css`.
- Servicios de Experiencias, Galería, Opiniones y Video conservados; sin migraciones ni cambios de Supabase.

## Pruebas recomendadas
1. `npm ci && npm run build`.
2. Abrir una experiencia con 0, 1, 2 y 7+ fotografías.
3. Abrir visor y usar Escape, flechas y Tab; comprobar retorno del foco y scroll.
4. Comprobar videos y opiniones fuera del visor, con y sin sesión.
5. Revisar 375px, 768px y escritorio.
