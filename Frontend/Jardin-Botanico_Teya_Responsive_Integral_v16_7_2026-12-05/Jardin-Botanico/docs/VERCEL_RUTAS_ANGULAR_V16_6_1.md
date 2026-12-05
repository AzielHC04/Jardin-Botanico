# Vercel: rutas directas de Angular (v16.6.1)

## Problema
La entrada `/` carga `index.html` y Angular redirige a `/home`, pero acceder a `/home` directamente (o actualizar esa página) devuelve 404 en Vercel sin fallback SPA.

## Corrección
Se añadió `vercel.json` en la misma carpeta que `angular.json`. La regla reescribe las rutas sin extensión a `/index.html` y permite que Angular Router resuelva `/home`, `/cuenta`, `/mi-cuenta`, `/reserva/:id`, etc. Los archivos con extensión (assets, JavaScript y CSS) no se redirigen para que los recursos faltantes produzcan 404 reales.

## Despliegue
Desde la carpeta con `angular.json`, ejecutar `npx vercel --prod`. Conservar la configuración `Output Directory: dist/jardin-botanico/browser`.

## Validación
Abrir directamente `/home`, `/eventos`, `/legal/terminos` y actualizar con F5. Verificar navegación y login. No se requiere cambiar Supabase ni Clip.

## Limitación
El proyecto Angular está configurado con `outputMode: server`; este despliegue usa los archivos estáticos en `browser`, no habilita SSR de Angular en Vercel.
