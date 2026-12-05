# Teya | Consulta de aceptaciones legales (v16.2)

## Alcance implementado

- Durante el registro de una cuenta **nueva**, el formulario exige marcar la aceptación de los términos para habilitar el envío.
- `ClientesService.registrarse()` envía en los metadatos del alta `acepta_terminos: true` y `version_terminos: base-2026-12-04`.
- **Sólo si fue ejecutada** `supabase/migrations/20261205010000_evidencias_terminos_registro.sql`, un trigger `AFTER INSERT` en `auth.users` registra en `public.aceptaciones_legales` el ID, documento `terminos`, versión, fecha/hora de servidor y fuente `registro_cuenta`.
- `aceptaciones_legales` tiene RLS habilitado, sin políticas de lectura ni escritura para `anon` o `authenticated`; se consulta desde el SQL Editor con privilegios administrativos. No contiene una pantalla de consulta en el panel de Teya.
- El sistema **no** registra actualmente aceptación independiente de aviso de privacidad, cookies o nuevas versiones de términos; tampoco recoge hash del texto, IP o un historial histórico previo a instalar la migración.
- **Limitación de integridad:** el trigger confía en una marca en `raw_user_meta_data`, que proviene del cliente. Demuestra que el alta incluyó dicha marca, no verifica por sí mismo que la persona leyó el documento ni constituye una constancia jurídicamente irrefutable. Para una auditoría formal se requiere un flujo de aceptación validado desde servidor y versionado inalterable.

## Consulta en Supabase > SQL Editor

```sql
SELECT
  a.id,
  u.email,
  a.usuario_id,
  a.documento,
  a.version_documento,
  a.aceptado_en,
  a.fuente
FROM public.aceptaciones_legales AS a
JOIN auth.users AS u ON u.id = a.usuario_id
ORDER BY a.aceptado_en DESC
LIMIT 100;
```

Para comprobar que la tabla existe antes de consultar:

```sql
SELECT to_regclass('public.aceptaciones_legales') AS tabla;
```

Si devuelve `NULL`, primero se debe aplicar la migración mencionada. Si la tabla está vacía, crea una cuenta **nueva de prueba** tras ejecutar la migración; no se rellenan aceptaciones históricas automáticamente. No se recomienda exponer esta tabla en Data API ni añadir una política pública de lectura.

## Estados y decisiones pendientes

Los textos legales aún son borradores, sujetos a validación de la empresa. La versión `base-2026-12-04` identifica el contenido base de esta entrega, pero no existe un repositorio de versiones legales inalterables. No considerar esta evidencia suficiente por sí sola para una auditoría de cumplimiento.
