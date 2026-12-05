# Teya v15 · Encabezados administrables y editores públicos

- Editor de cada página: `/admin/contenido/paginas/{eventos|experiencias|jardin|visitas-escolares|contacto}`.
- **Fotografía del encabezado** disponible dentro del bloque «Encabezado principal». Admite JPG, PNG o WebP de hasta 5 MB; utiliza el bucket público ya existente `contenido-publico`, en `contenido-paginas/{pagina}/hero/`.
- Después de seleccionar y subir una fotografía, se debe pulsar **Guardar todos los cambios**; el URL se almacena en `contenido_paginas.imagen_url` del registro `hero/principal`.
- La opción «Usar imagen predeterminada» guarda el valor nulo. Las páginas usan imágenes previas como respaldo mientras no haya una imagen personalizada.
- No modifica registros ni imágenes de Home, ni requiere nuevas columnas o migraciones.
- Los datos y los textos existentes permanecen en `contenido_paginas`.
- Permisos: un administrador debe poder insertar en el bucket `contenido-publico` y actualizar `contenido_paginas` con las políticas RLS existentes.
- Revisión recomendada: compilar con `npm run build`, cargar fotografía por cada sección, guardar, recargar editor y verificar la portada pública, incluyendo móvil; comprobar permisos y el bucket en Supabase.
- Una imagen subida sin guardar el formulario queda almacenada pero sin asignar; en producción se recomienda una limpieza periódica de archivos no referenciados.
