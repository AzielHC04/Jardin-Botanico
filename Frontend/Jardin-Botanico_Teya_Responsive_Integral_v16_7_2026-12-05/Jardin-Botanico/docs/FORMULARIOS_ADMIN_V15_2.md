# Teya · Formularios administrativos v15.2

Base: v15.1 (navegación entre editores).

## Cambio

Se impide el redimensionamiento manual de todos los campos `<textarea>` dentro del contenedor `.teya-admin`. Se conserva el tamaño definido por cada formulario y el desplazamiento interior para contenidos extensos, evitando que el usuario pueda arrastrar los campos fuera del contenedor.

La regla se centraliza en `src/styles.css`, sin afectar los campos de texto de las páginas públicas ni agregar dependencias.

## Validación

- Probar descripciones en Contenido general y los editores de páginas, eventos, experiencias, etc.
- Verificar que no aparezca el tirador de esquina y que el texto largo pueda leerse con el desplazamiento del campo.
- Ejecutar `npm run build` localmente. No se ejecutó en el entorno de empaquetado porque no incluye `node_modules`.

No se necesitan cambios de Supabase.
