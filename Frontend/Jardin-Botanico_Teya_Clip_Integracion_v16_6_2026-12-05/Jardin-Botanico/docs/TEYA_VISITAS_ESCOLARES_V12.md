# Teya — Visitas escolares v12

## Alcance
- Rediseño integral de la página pública con identidad editorial Teya.
- Información extensa de espacios educativos, contenidos de paquetes, beneficios y condiciones en apartados nativos expandibles (`details/summary`).
- Se conservan visibles nombres, precios, horarios, introducción y procedimiento de solicitud.
- Los botones «Conocer los paquetes», «Solicitar una visita» y «Solicitar información» ya no emplean vínculos `href="#..."`: desplazan y enfocan sus secciones dentro del componente para evitar redireccionamientos a Home bajo el enrutamiento Angular.
- Se mantiene el documento real `public/docs/visitas-escolares/requerimientos-visitas-escolares.docx` y el enlace a `/contacto`.
- No se alteraron las consultas Supabase, los datos administrables ni las condiciones de la visita.

## Comprobación local
1. `npm ci && npm run build`.
2. En `/visitas-escolares`, comprobar ambos botones de cabecera y los de cada paquete.
3. Abrir/cerrar los espacios, detalles de los paquetes, beneficios y condiciones.
4. Comprobar el archivo DOCX y «Consultar medios de envío».
5. Revisar móvil/teclado y preferencia de movimiento reducido.
