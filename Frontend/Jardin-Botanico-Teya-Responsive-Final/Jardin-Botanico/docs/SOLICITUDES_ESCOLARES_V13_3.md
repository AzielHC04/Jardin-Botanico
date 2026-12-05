# Visitas escolares v13.3 — Documento oficial obligatorio

## Flujo público
1. Descarga el documento oficial `public/docs/visitas-escolares/requerimientos-visitas-escolares.docx` (idéntico al archivo proporcionado).
2. Completa los apartados de **Datos generales**, **Datos de logística** y **Firma de responsabilidad**.
3. Inicia sesión, indica institución, correo, paquete y opcionalmente fecha preferida.
4. Adjunta el documento firmado en PDF o DOCX (máximo 5 MB) y envía.

Los datos detallados se leen del documento, no se repiten en la web. El administrador consulta el archivo privado desde el módulo de Solicitudes escolares. Las solicitudes no equivalen a reservas confirmadas.

## Actualización de Supabase
Primero debe estar aplicada `20261204140000_solicitudes_escolares.sql` de v13, luego ejecutar `20261204163000_formato_escolar_obligatorio.sql`.
La migración permite campos detallados NULL y exige documento y paquete válido en solicitudes **nuevas**. Los registros históricos continúan disponibles y editables.

## Pendiente antes del uso real
Comprobar `npm run build` y probar RLS con visitante y administrador. La presencia de un archivo en Supabase no prueba que esté completado o firmado: corresponde verificarlo al personal, además de aplicar análisis antimalware y política de conservación de documentos.
