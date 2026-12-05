import { Injectable } from '@angular/core';
import { ContenidoPaginasService } from './contenido-paginas.service';
import { ContenidoPagina } from '../models/contenido-pagina.model';
@Injectable({providedIn:'root'})
export class PaginaTextosService {
  constructor(private contenido: ContenidoPaginasService) {}
  cargar(pagina: string): Promise<ContenidoPagina[]> { return this.contenido.obtenerPagina(pagina, 'es'); }
  imagen(bloques: ContenidoPagina[], seccion: string, clave: string, respaldo: string): string {
    return bloques.find(x => x.seccion === seccion && x.clave === clave)?.imagen_url?.trim() || respaldo;
  }
  campo(bloques: ContenidoPagina[], seccion: string, campo:'etiqueta'|'titulo'|'texto'|'texto_secundario', defecto:string): string {
    const reg=bloques.find(x=>x.seccion===seccion);
    return (reg?.[campo] || defecto).trim();
  }
}
