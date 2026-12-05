# Teya v15.5 — Último ajuste de banners

## Problemas corregidos

1. La etiqueta superior de Eventos tenía un fondo, borde y esquinas redondeadas de un estilo anterior. Se retira únicamente en el encabezado de Eventos.
2. Los seis banners tenían contenedores padre de anchos diferentes (por ejemplo, 1230 px en Jardín y Experiencias, 1350 px con padding en Eventos y 1460 px en Visitas escolares). Se igualan las **dimensiones externas del banner**, no las del contenido interno de cada página.

## Dimensiones

- Escritorio (más de 900 px): ancho máximo 1320 px, 24 px de margen mínimo por lado, altura 470 px.
- Tableta (741 a 900 px): mismo ancho fluido y altura 460 px.
- Móvil (hasta 740 px): margen 12 px por lado; los banners internos pueden crecer según el contenido para no recortar títulos o descripciones. Home conserva su configuración móvil y carrusel.
- Radio: 26 px en escritorio y 20 px en móvil.

## Alcance

Se modificó únicamente `src/styles.css`. Se preservan textos e imágenes administrables, Supabase, rutas, carrusel, reservas y funciones de los botones. No requiere migración SQL.

## Pruebas locales recomendadas

Ejecutar `npm run build` y verificar Home, Eventos, Experiencias, Jardín, Visitas escolares y Contacto en 1440, 1024, 768, 390 y 320 px de viewport. Con textos administrables extensos, comprobar que el contenido no quede recortado en escritorio. Si se prevén títulos considerablemente más largos que los actuales, se deberá optar por una altura mínima adaptable.
