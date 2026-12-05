export interface RutaPublicaOpcion {
  etiqueta: string;
  ruta: string;
  descripcion: string;
}

export const RUTAS_PUBLICAS: RutaPublicaOpcion[] = [
  { etiqueta: 'Inicio', ruta: '/home', descripcion: 'Página principal del sitio.' },
  { etiqueta: 'Eventos', ruta: '/eventos', descripcion: 'Agenda y listado de eventos.' },
  { etiqueta: 'Experiencias', ruta: '/experiencias', descripcion: 'Listado de experiencias disponibles.' },
  { etiqueta: 'Jardín Botánico', ruta: '/jardin', descripcion: 'Página del jardín y sus colecciones.' },
  { etiqueta: 'Visitas escolares', ruta: '/visitas-escolares', descripcion: 'Paquetes, condiciones y formato para instituciones educativas.' },
  { etiqueta: 'Contacto', ruta: '/contacto', descripcion: 'Información de contacto y ubicación.' }
];
