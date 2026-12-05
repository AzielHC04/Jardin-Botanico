export type IdiomaContenido =
  | 'es'
  | 'en';


export interface ContenidoPagina {

  id: string;

  pagina: string;

  seccion: string;

  clave: string;

  idioma: IdiomaContenido;

  etiqueta: string | null;

  titulo: string | null;

  subtitulo: string | null;

  texto: string | null;

  texto_secundario: string | null;

  imagen_url: string | null;

  texto_boton: string | null;

  ruta_boton: string | null;

  texto_boton_secundario: string | null;

  ruta_boton_secundario: string | null;

  orden: number;

  activo: boolean;

  metadata: Record<string, unknown>;

  created_at: string;

  updated_at: string;

}


export interface ContenidoPaginaPayload {

  pagina: string;

  seccion: string;

  clave: string;

  idioma: IdiomaContenido;

  etiqueta: string | null;

  titulo: string | null;

  subtitulo: string | null;

  texto: string | null;

  texto_secundario: string | null;

  imagen_url: string | null;

  texto_boton: string | null;

  ruta_boton: string | null;

  texto_boton_secundario: string | null;

  ruta_boton_secundario: string | null;

  orden: number;

  activo: boolean;

  metadata: Record<string, unknown>;

}
