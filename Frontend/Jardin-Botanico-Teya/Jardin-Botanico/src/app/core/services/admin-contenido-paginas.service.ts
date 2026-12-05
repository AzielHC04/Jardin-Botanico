import {
  Injectable
} from '@angular/core';

import {
  SupabaseService
} from './supabase.service';

import {
  ContenidoPagina,
  ContenidoPaginaPayload,
  IdiomaContenido
} from '../models/contenido-pagina.model';


@Injectable({
  providedIn: 'root'
})
export class AdminContenidoPaginasService {


  constructor(
    private supabaseService:
      SupabaseService
  ) {}


  async obtenerPagina(
    pagina: string,
    idioma: IdiomaContenido = 'es'
  ): Promise<ContenidoPagina[]> {

    const {
      data,
      error
    } = await this.supabaseService
      .client
      .schema('public')
      .from('contenido_paginas')
      .select(`
        id,
        pagina,
        seccion,
        clave,
        idioma,
        etiqueta,
        titulo,
        subtitulo,
        texto,
        texto_secundario,
        imagen_url,
        texto_boton,
        ruta_boton,
        texto_boton_secundario,
        ruta_boton_secundario,
        orden,
        activo,
        metadata,
        created_at,
        updated_at
      `)
      .eq(
        'pagina',
        pagina
      )
      .eq(
        'idioma',
        idioma
      )
      .order(
        'orden',
        {
          ascending: true
        }
      );


    if (error) {

      console.error(
        `Error al obtener contenido administrativo de ${pagina}:`,
        error
      );

      throw error;

    }


    return (
      data ?? []
    ) as ContenidoPagina[];

  }


  async guardarBloques(
    bloques: ContenidoPaginaPayload[]
  ): Promise<void> {

    if (
      bloques.length === 0
    ) {

      return;

    }


    const {
      error
    } = await this.supabaseService
      .client
      .schema('public')
      .from('contenido_paginas')
      .upsert(
        bloques,
        {
          onConflict:
            'pagina,seccion,clave,idioma'
        }
      );


    if (error) {

      console.error(
        'Error al guardar contenido de páginas:',
        error
      );

      throw error;

    }

  }


  async subirImagenContenido(
    archivo: File,
    pagina: string,
    seccion: string
  ): Promise<string> {

    if (
      !archivo.type.startsWith(
        'image/'
      )
    ) {

      throw new Error(
        'El archivo seleccionado no es una imagen.'
      );

    }


    const limite =
      5 * 1024 * 1024;


    if (
      archivo.size > limite
    ) {

      throw new Error(
        'La imagen supera el límite de 5 MB.'
      );

    }


    const extension =
      archivo.name
        .split('.')
        .pop()
        ?.toLowerCase()
      || 'webp';


    const identificador =
      Math.random()
        .toString(36)
        .slice(
          2,
          9
        );


    const ruta =
      `contenido-paginas/${pagina}/${seccion}/`
      + `${Date.now()}-${identificador}.${extension}`;


    const {
      error
    } = await this.supabaseService
      .client
      .storage
      .from(
        'contenido-publico'
      )
      .upload(
        ruta,
        archivo,
        {
          cacheControl:
            '3600',

          upsert:
            false,

          contentType:
            archivo.type
        }
      );


    if (error) {

      console.error(
        'Error al subir imagen de contenido:',
        error
      );

      throw error;

    }


    const {
      data
    } = this.supabaseService
      .client
      .storage
      .from(
        'contenido-publico'
      )
      .getPublicUrl(
        ruta
      );


    return data.publicUrl;

  }

}
