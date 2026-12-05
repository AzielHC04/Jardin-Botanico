# Teya v16.7 — Correcciones responsive transversales

Base: v16.6.1 (rutas Vercel). Sólo se modifica `src/styles.css`.

## Problemas encontrados y ajustes

1. **Tarjetas "Una visita para cada interés" (Home):** una regla global más específica mantenía tres columnas incluso en móviles, aunque el componente establecía una columna. Se añadió un breakpoint con selector de igual especificidad para 1 columna en <=740 px; dos columnas para tableta entre 741 y 920 px. Las tarjetas recuperan un ancho legible y el texto puede saltar de línea.
2. **Carrusel Home:** se elimina en móviles el tamaño rígido y el crecimiento forzado de los enlaces. El contenido se adapta a la anchura, los botones dejan de desbordarse y los controles permanecen dentro del banner. El alto puede crecer con los textos administrables; no se modifica la lógica de rotación/pausa.
3. **Encabezados internos:** anchura y altura adaptable en móvil, protegiendo títulos y acciones de textos largos sin romper el recorte fotográfico.
4. **Páginas públicas:** imágenes, vídeos, formularios y textos respetan el ancho de pantalla sin alterar los estilos de escritorio. Se mantiene la adaptación específica que ya tenía cada componente.
5. **Panel administrativo:** se limitan los anchos de tarjetas, campos y contenidos; las tablas dentro de contenedores identificables permiten desplazamiento horizontal local en vez de deformar el diseño.
6. **Comprobantes y visitas escolares:** una sola columna para datos en pantallas estrechas y para los campos/etapas de la solicitud; token QR legible con saltos controlados.

## Pruebas recomendadas en el navegador

- Dispositivos: 320, 360, 375, 390, 430, 768, 1024 y 1440 px.
- Home: probar los tres banners con títulos de distinto tamaño, pulsar flechas/pausa, revisar los tres paneles de orientación.
- Eventos y Experiencias: encabezado, tarjetas, filtros, vista de detalle y reserva.
- Jardín, Flora catálogo y ficha: bloques, fotos, visor y botones.
- Visitas escolares: acordeones, descarga DOCX, selector de adjunto y formulario.
- Contacto y legales: mapa, footer, navegación y visor en registro.
- Mi cuenta y comprobante: formularios, token QR de 48 caracteres, impresión.
- Administración: menú móvil, dashboard, eventos, experiencias, contenido, solicitudes, reservas y QR.
- Recargar rutas internas de Vercel (se conserva `vercel.json`).

## Validación

Este paquete no modifica lógica TypeScript, rutas Angular, esquemas SQL, Edge Functions, datos ni secretos. El CSS fue revisado sintácticamente; ejecutar `npm run build` y efectuar pruebas reales de navegador antes de producción.
