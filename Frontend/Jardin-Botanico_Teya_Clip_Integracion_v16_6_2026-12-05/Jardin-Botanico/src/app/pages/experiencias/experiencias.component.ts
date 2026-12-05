import {
  Component,
  OnInit, OnDestroy
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  RouterLink
} from '@angular/router';

import {
  SupabaseService
} from '../../core/services/supabase.service';

import {
  Experiencia
} from '../../core/models/experiencia.model';


import { PaginaTextosService } from '../../core/services/pagina-textos.service';
import { ContenidoPagina } from '../../core/models/contenido-pagina.model';

@Component({
  selector:
    'app-experiencias',

  standalone:
    true,

  imports: [
    CommonModule,
    FormsModule,
    RouterLink
  ],

  templateUrl:
    './experiencias.component.html',

  styleUrl:
    './experiencias.component.css'
})
export class ExperienciasComponent
implements OnInit, OnDestroy {
  bloquesPagina: ContenidoPagina[] = [];
  txt(seccion: string, campo: 'etiqueta'|'titulo'|'texto'|'texto_secundario', defecto: string): string {
    return this.textosPagina.campo(this.bloquesPagina, seccion, campo, defecto);
  }
  private async cargarTextosPagina(): Promise<void> {
    try { this.bloquesPagina = await this.textosPagina.cargar('experiencias'); }
    catch (error) { console.warn('Contenido por página no disponible:', error); }
  }
  


  experiencias: Experiencia[] = [];
  busqueda = '';
  categoriaActual = 'Todas';

  get categorias(): string[] {
    return ['Todas', ...new Set(this.experiencias
      .map(e => e.categoria?.trim() || '')
      .filter(Boolean))];
  }

  get experienciasFiltradas(): Experiencia[] {
    const consulta = this.busqueda.trim().toLocaleLowerCase('es-MX');
    return this.experiencias.filter(experiencia => {
      if (this.categoriaActual !== 'Todas' && experiencia.categoria?.trim() !== this.categoriaActual) return false;
      if (!consulta) return true;
      return [experiencia.titulo, experiencia.subtitulo, experiencia.descripcion, experiencia.categoria, experiencia.etiqueta]
        .some(valor => (valor || '').toLocaleLowerCase('es-MX').includes(consulta));
    });
  }

  limpiarFiltros(): void { this.busqueda = ''; this.categoriaActual = 'Todas'; }

  /** Desplazamiento interno: evita que un href relativo a la base del sitio redirija a Home. */
  explorarCatalogo(): void {
    if (typeof document === 'undefined') return;
    const catalogo = document.getElementById('catalogo-experiencias');
    if (!catalogo) return;
    const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    catalogo.scrollIntoView({ behavior: reducirMovimiento ? 'instant' : 'smooth', block: 'start' });
    catalogo.focus({ preventScroll: true });
  }


  cargando:
    boolean = true;


  errorCarga:
    boolean = false;


  constructor(
    private supabaseService:
      SupabaseService,
    public textosPagina: PaginaTextosService
  ) {}


  async ngOnInit():
    Promise<void> {
    void this.cargarTextosPagina();

    await this.cargarExperiencias();

  }


  private async cargarExperiencias():
    Promise<void> {

    this.cargando =
      true;


    this.errorCarga =
      false;


    try {

      this.experiencias =
        await this.supabaseService
          .obtenerExperienciasActivas();

    }
    catch (error) {

      console.error(
        'No fue posible cargar experiencias:',
        error
      );


      this.experiencias =
        [];


      this.errorCarga =
        true;

    }
    finally {

      this.cargando =
        false;

    }

  }

  ngOnDestroy():void {}
}