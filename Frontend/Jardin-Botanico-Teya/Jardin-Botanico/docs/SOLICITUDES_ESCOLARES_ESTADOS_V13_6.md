# Teya v13.6 · Tres estados para solicitudes escolares

## Cambios
- El panel administrativo solo ofrece **Pendiente**, **Aprobada** y **Rechazada**.
- El filtro, el selector y las etiquetas de estado usan exactamente esos valores.
- Las solicitudes antiguas en `en_revision` e `informacion_adicional` pasan a `pendiente` mediante SQL; conservan su folio, documento y nota interna.
- El contador administrativo sigue contando exclusivamente `pendiente`.
- **Aprobada** no significa reserva confirmada, pago acreditado ni QR generado.

## Aplicación en Supabase
En SQL Editor, una vez instaladas las migraciones originales de v13 y v13.3, ejecuta:

`supabase/migrations/20261204180000_solicitudes_escolares_tres_estados.sql`

**Haz una copia de seguridad antes de cambiar los datos.** Si ya existen notas internas relativas a «Información adicional», continuarán guardadas y visibles; revisa las solicitudes convertidas a Pendiente para decidir su resolución.

## Comprobación de solo lectura
```sql
SELECT estado, count(*) AS cantidad
FROM public.solicitudes_escolares
GROUP BY estado
ORDER BY estado;
```
Solo deberían aparecer `pendiente`, `aprobada` y `rechazada`.

## Orden sugerido para pruebas
1. Instala el proyecto v13.6 y ejecuta `npm run build`.
2. Aplica la migración SQL.
3. Actualiza el panel; comprueba los tres filtros y el selector.
4. Cambia una solicitud de Pendiente a Aprobada y luego verifica que el contador baje.
5. Comprueba que documentos y notas existentes continúan disponibles.

**Nota:** si se instala la interfaz antes de aplicar SQL, las solicitudes con estados antiguos aún pueden aparecer en la lista sin coincidir con los filtros; aplica la migración antes de validar el panel.
