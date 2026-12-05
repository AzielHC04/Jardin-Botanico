# Contacto v14.1 — recuperación del mapa

En v14 se restringió el campo `mapa_embed_url` a URLs con ruta `/maps/embed`. El formato clásico de Google Maps (`https://maps.google.com/maps?q=...&output=embed`) quedó rechazado y se activaba el mensaje alternativo.

Esta corrección acepta las URLs oficiales de inserción de Google Maps tanto en formato actual como clásico y admite código iframe pegado accidentalmente. Si el enlace guardado no es incrustable, utiliza la dirección/referencia administrable de `configuracion_sitio` para construir un mapa con `output=embed`. Se rechazan hosts ajenos a Google Maps como fuente de iframe.

La carga del mapa requiere conexión a Google Maps. No se modificaron valores de Supabase ni se necesita migración.

Pruebas locales recomendadas: recargar Contacto con URL `maps/embed`, con URL `maps?q=...&output=embed`, con un enlace compartido no incrustable más dirección válida y en pantalla móvil. Confirmar que el pin corresponde a la ubicación real del jardín.
