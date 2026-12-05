import {
  Injectable
} from '@angular/core';

import {
  SupabaseService
} from './supabase.service';

import {
  ContenidoPagina,
  IdiomaContenido
} from '../models/contenido-pagina.model';


@Injectable({
  providedIn: 'root'
})
export class ContenidoPaginasService {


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
      .eq(
        'activo',
        true
      )
      .order(
        'orden',
        {
          ascending: true
        }
      );


    if (error) {

      console.error(
        `Error al obtener contenido de ${pagina}:`,
        error
      );

      throw error;

    }


    return (
      data ?? []
    ) as ContenidoPagina[];

  }

}
