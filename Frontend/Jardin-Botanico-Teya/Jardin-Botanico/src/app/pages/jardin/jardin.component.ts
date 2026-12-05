import {
  Component,
  OnInit, OnDestroy
} from '@angular/core';

import {
  CommonModule
} from '@angular/common';

import {
  RouterLink
} from '@angular/router';

import {
  ColeccionBotanica
} from '../../core/models/coleccion-botanica.model';

import {
  JardinService
} from '../../core/services/jardin.service';


import { FichaBotanica, FichasBotanicasService } from '../../core/services/fichas-botanicas.service';
import { PaginaTextosService } from '../../core/services/pagina-textos.service';
import { ContenidoPagina } from '../../core/models/contenido-pagina.model';

@Component({
  selector:
    'app-jardin',

  standalone:
    true,

  imports: [
    CommonModule,
    RouterLink
  ],

  templateUrl:
    './jardin.component.html',

  styleUrl:
    './jardin.component.css'
})
export class JardinComponent
implements OnInit, OnDestroy {
  bloquesPagina: ContenidoPagina[] = [];
  txt(seccion: string, campo: 'etiqueta'|'titulo'|'texto'|'texto_secundario', defecto: string): string {
    return this.textosPagina.campo(this.bloquesPagina, seccion, campo, defecto);
  }
  private async cargarTextosPagina(): Promise<void> {
    try { this.bloquesPagina = await this.textosPagina.cargar('jardin'); }
    catch (error) { console.warn('Contenido por página no disponible:', error); }
  }
  


  fichas: FichaBotanica[] = [];
  colecciones:
    ColeccionBotanica[] = [];


  cargando:
    boolean = true;


  errorCarga:
    boolean = false;


  constructor(
    private jardinService:
      JardinService,
    private fichasService: FichasBotanicasService,
    public textosPagina: PaginaTextosService
  ) {}


  async ngOnInit():
    Promise<void> {
    void this.cargarTextosPagina();

    try {

      this.colecciones = await this.jardinService.obtenerColeccionesActivas();
      try {this.fichas=await this.fichasService.listar();}
      catch(error){console.warn('Fichas botánicas aún no configuradas',error);}

    }
    catch (error) {

      console.error(
        'No fue posible cargar las colecciones:',
        error
      );


      this.errorCarga =
        true;

    }
    finally {

      this.cargando =
        false;

    }

  }

  irAColecciones(): void {
    const destino = document.getElementById('colecciones-jardin');
    if (!destino) return;
    const movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    destino.scrollIntoView({behavior: movimientoReducido ? 'auto' : 'smooth', block: 'start'});
    destino.focus({preventScroll: true});
  }

  async reintentar(): Promise<void> {
    this.cargando = true;
    this.errorCarga = false;
    try {
      this.colecciones = await this.jardinService.obtenerColeccionesActivas();
    } catch (error) {
      console.error('No fue posible cargar las colecciones:', error);
      this.errorCarga = true;
    } finally {
      this.cargando = false;
    }
  }

  ngOnDestroy():void {}
}