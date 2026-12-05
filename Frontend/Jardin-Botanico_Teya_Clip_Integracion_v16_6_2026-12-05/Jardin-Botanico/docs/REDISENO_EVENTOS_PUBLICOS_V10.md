# Teya · Eventos públicos v10

Base: Experiencias v9.4.1, aprobada para continuar.

## Alcance
- Página pública `/eventos`: hero fotográfico moderado, agenda en cuadrícula, filtros Hoy/Próximos/Pasados, especiales y cierre institucional.
- Tarjetas de eventos compartidas: altura adaptable, jerarquía de fecha/título/descripción/horario/precio y botón hacia `/reserva/:id`.
- Contenido textual del hero y de los encabezados sigue conectado con `PaginaTextosService`.
- No se modificaron modelos de eventos, servicios Supabase, reservas, pagos, tickets ni RLS.
- Se retiró el carrusel automático de 5 segundos en la agenda: el catálogo es estable, para facilitar lectura y comparación.

## Pruebas pendientes
1. `npm ci && npm run build`
2. Verificar filtros Hoy/Próximos/Pasados, especialmente a medianoche en America/Merida.
3. Abrir el detalle de un evento regular y uno especial; verificar fecha, precio y flujo de reserva.
4. Comprobar estados cargando/error/vacío y vista móvil, tableta y escritorio.
5. Confirmar que los textos editados desde Administración / Contenido siguen visibles.
