# Teya — Home pública v8: corrección del carrusel y continuidad visual

## Cambios
- Hero limitado a una altura de 340–445 px en escritorio y 370–445 px en móvil, según ancho.
- Restaurado carrusel con flechas, indicadores, reproducción pausada/reanudable y fundido entre banners.
- Rotación automática pausada al situar el cursor o el foco sobre el carrusel; intervalo de 9 segundos.
- El carrusel no inicia avance automático cuando el navegador declara `prefers-reduced-motion: reduce`.
- Fotografías de hero, jardín y experiencias con tratamiento visual más uniforme (saturación/contraste, radios y sombras).
- Se preservan banners administrables, sus enlaces y el resto de la Home v7.

## Pruebas pendientes
No se pudieron instalar dependencias en este entorno; ejecutar `npm ci && npm run build` en el proyecto.
Comprobar en navegador el carrusel con 0, 1 y varios banners; flechas, indicadores,
pausa, teclado, móvil y preferencia de movimiento reducido.
