# Teya · Cierre visual del panel administrativo v5

Base: versión v4 aprobada.

## Alcance
1. Comunidad / Opiniones: vista nueva, indicadores, filtros, estados, respuesta de moderación y diseño responsive. Se conserva el servicio `MediaOpinionesService` y sus métodos.
2. Barra lateral: tipografía Nunito Sans uniforme en “Ver sitio público” y “Salir de la cuenta”, con tamaños y estados interactivos consistentes.
3. Encabezado superior: variante marfil/salvia, acento dorado y tipografía/espaciado Teya.
4. Entradas de archivos: botones nativos estilizados dentro del panel; se respetan campos ocultos tras botones ya personalizados.

## Validación requerida en equipo local
```
npm ci
npm run build
```

Comprobar visualmente a 390, 768 y 1440 px, así como subir una imagen de una ficha botánica, galerías de eventos, fotos de experiencias e imágenes de Inicio. Moderar una opinión con rol autorizado y verificar que se actualice el estado.
