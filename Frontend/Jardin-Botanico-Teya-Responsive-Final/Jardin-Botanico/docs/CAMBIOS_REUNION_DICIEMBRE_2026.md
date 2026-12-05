# Ajustes solicitados en reunión — 3 de diciembre de 2026

## Alcance implementado

- **Inicio de sesión unificado:** `/cuenta` sirve para personal administrativo y visitantes. Tras autenticar, el sistema verifica en `perfiles_admin` si existe un perfil administrativo activo y redirige a `/admin` o `/mi-cuenta`. El registro abierto sigue creando cuentas de visitantes; no asigna privilegios administrativos.
- **Compatibilidad:** `/admin/login` redirige a `/cuenta`; los enlaces y rutas de módulos `/admin/...` se mantienen.
- **Dashboard administrativo:** nuevo contenedor persistente con menú lateral por categorías, navegación responsive y enlace para regresar al sitio público. `Resumen` muestra conteos reales (si RLS permite la consulta) y últimas reservas. No hay métricas simuladas.
- **Solo español:** retiradas las opciones de traducción de la navegación y de los editores de Home y otras páginas. El contenido se consulta/guarda con `idioma='es'`. No se borran columnas ni traducciones antiguas de Supabase.

## Instalación

1. Respaldar la versión anterior del proyecto.
2. Extraer el ZIP, entrar a `Jardin-Botanico` y ejecutar `npm install` y `npm run build`.
3. Ejecutar `npm start` y probar los accesos de administrador y visitante.
4. No ejecutar SQL: no se requieren migraciones para estos cambios.

## Verificaciones de aceptación

1. Usuario anónimo: `Iniciar sesión` abre `/cuenta` y muestra un único formulario.
2. Administrador activo: credenciales correctas -> `/admin`; puede navegar entre módulos sin volver al menú de tarjetas.
3. Visitante: credenciales correctas -> `/mi-cuenta` y no puede abrir `/admin`.
4. Acceso antiguo `/admin/login` -> `/cuenta`.
5. Un usuario autenticado sin perfil administrativo no puede elevar su rol desde la interfaz.
6. `/admin/contenido/paginas/visitas-escolares` continúa administrando contenido escolar.
7. No aparecen selectores ES/EN; contenidos editables se guardan en español.
8. Verificar en móvil que el menú lateral se puede desplegar y cerrar.

**Limitaciones:** la bandeja de solicitudes escolares todavía no forma parte de esta fase; el módulo actual edita contenidos y publica el documento descargable. Clip y Perplexity permanecen pendientes de credenciales y validación real. No se han modificado políticas RLS ni datos existentes.


## Ajuste posterior acordado
- Se sustituyeron iconos abstractos por iconos semánticos en navegación y tarjetas administrativas.
- Se reemplazó la marca con estrella por un monograma neutro dentro del panel administrativo.
- Resumen, Reservas y Validación QR ahora comparten un encabezado verde unificado basado en la referencia de Validación QR.
- Se moderó la jerarquía visual de Reservas y se reforzó la legibilidad del Resumen.
