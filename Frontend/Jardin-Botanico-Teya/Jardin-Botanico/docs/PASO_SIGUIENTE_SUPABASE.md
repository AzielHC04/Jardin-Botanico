# Paso siguiente: homologación segura con Supabase

## Estado al recibir este paquete

- `npm run build` funcionó en Windows: compilación de producción superada.
- La advertencia `qrcode` CommonJS es no bloqueante; se revisará durante optimización futura.
- **No se ha ejecutado el SQL contra tu base de datos.** No se puede considerar validado el funcionamiento real de usuarios, reservas, pagos ni QR.

## Qué cambió

El archivo `supabase/migrations/20261118_02_plataforma_integral.sql` utiliza ahora `pg_catalog.gen_random_uuid()` para crear los tokens aleatorios privados (combinación de dos UUID aleatorios), sin depender del esquema donde esté instalada `pgcrypto`. Se corrigió la declaración de variables y se refuerza la revocación de escrituras públicas sobre `pagos_clip`. No cambian tablas ni nombres de RPC, rutas o campos.

## Proceso de instalación

1. **Usar un proyecto Supabase de pruebas**, de ser posible una copia de estructura y datos ficticios, no el sitio de producción. Respaldar tablas, funciones, triggers, RLS, Storage y las reservas existentes antes de cualquier migración. No es suficiente tener solo una exportación de filas.
2. En **Supabase → SQL Editor**, ejecutar `supabase/diagnosticos/01_preflight_solo_lectura.sql`. Son únicamente consultas SELECT; copiar las cinco salidas sin revelar datos personales. Si SQL Editor solo muestra el resultado de la última consulta, selecciona y ejecuta cada bloque `1/5` a `5/5` por separado. Verificar que no aparezcan `FALTA` ni `REVISAR_TIPO`. Revisar especialmente los triggers y las políticas de `reservas`, porque la migración sustituye las políticas actuales.
3. Si hay `FALTA` / `REVISAR_TIPO`, **detenerse** y adaptar la migración al esquema que está realmente instalado. No forzarla.
4. Como ya utilizas Home administrable, `contenido_paginas` debería existir. Si falta, completar primero el script `supabase_contenido_paginas.sql` original (se recomienda probarlo en staging). **No repetirlo para reparar un error de esquema sin revisar el motivo.**
5. Ejecutar la migración completa **corregida** `supabase/migrations/20261118_02_plataforma_integral.sql`. Está en una transacción. No pegar solo partes.
6. Solo si el editor responde `Success`, ejecutar `supabase/diagnosticos/02_postflight_solo_lectura.sql`. Confirmar las cinco salidas: tablas nuevas con RLS, columnas, RPC, permisos y políticas.
7. En **Integrations → Data API**, comprobar exposición selectiva de las tablas y funciones usadas por Angular; en tu proyecto la exposición automática está desactivada. **No exponer las funciones auxiliares** `puede_gestionar_contenido`, `actualizar_updated_at` ni `crear_perfil_usuario`.
8. Antes de permitir tráfico real, probar con usuarios ficticios: login administrativo, alta de usuario normal, creación de reserva gratuita, cálculo de cupo, consulta privada de ticket, confirmación administrativa, validación QR una vez y rechazo al repetirlo. Ver `docs/GUIA_INSTALACION.md` para más casos.

## Importante

- **No activar Clip ni Perplexity**: las Edge Functions están preparadas pero requieren credenciales, límites, pruebas de webhooks y revisión de seguridad.
- No probar QR/pagos sobre reservas reales del negocio antes de verificar RLS y políticas.
- `clip-crear-checkout`, `clip-webhook` y `teya-asistente` continúan en modo base, no homologados.
- La ejecución de `01_preflight_solo_lectura.sql` no cambia tu base. Es el primer paso seguro que podemos dar ahora.
