import {
  Component,
  OnDestroy,
  OnInit,
  AfterViewInit,
  ElementRef,
  Inject,
  PLATFORM_ID
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

import {
  CommonModule
} from '@angular/common';

import {
  RouterLink
} from '@angular/router';

import {
  SupabaseService
} from '../../core/services/supabase.service';

import {
  ContenidoPaginasService
} from '../../core/services/contenido-paginas.service';
import { PaginaTextosService } from '../../core/services/pagina-textos.service';

import {
  Banner
} from '../../core/models/banner.model';

import {
  ConfiguracionSitio
} from '../../core/models/configuracion-sitio.model';

import {
  ContenidoPagina
} from '../../core/models/contenido-pagina.model';

import {
  Evento
} from '../../core/models/evento.model';

import {
  Experiencia
} from '../../core/models/experiencia.model';

import {
  EventoCardComponent
} from '../../shared/evento-card/evento-card.component';


interface ExperienciaHome {

  id: string;

  titulo: string;

  descripcion: string;

  imagen: string;

  ruta: string;

}


interface EventoHome {

  id: string;

  titulo: string;

  descripcion: string;

  horario: string;

  precio: string;

  imagen: string;

}


@Component({
  selector: 'app-home',

  standalone: true,

  imports: [
    CommonModule,
    RouterLink,
    EventoCardComponent
  ],

  templateUrl:
    './home.component.html',

  styleUrl:
    './home.component.css'
})
export class HomeComponent
implements OnInit, AfterViewInit, OnDestroy {


  banners:
    Banner[] = [];


  bannerIndex:
    number = 0;

  carruselPausado = false;
  carruselEnInteraccion = false;
  private intervaloCarrusel: ReturnType<typeof setInterval> | null = null;
  private observadorSecciones: IntersectionObserver | null = null;
  private readonly esNavegador: boolean;


  experienciasDestacadas:
    ExperienciaHome[] = [];


  eventosDestacados:
    EventoHome[] = [];


  contenidoHome:
    ContenidoPagina[] = [];


  configuracionSitio:
    ConfiguracionSitio | null = null;


  cargandoEventos:
    boolean = true;



  constructor(

    private supabaseService:
      SupabaseService,

    private contenidoPaginasService:
      ContenidoPaginasService,
    private paginaTextos: PaginaTextosService,
    private readonly elementoHost: ElementRef<HTMLElement>,
    @Inject(PLATFORM_ID) platformId: object

  ) {
    this.esNavegador = isPlatformBrowser(platformId);
  }


  async ngOnInit():
    Promise<void> {

    await Promise.all([

      this.cargarBanners(),

      this.cargarExperiencias(),

      this.cargarEventos(),

      this.cargarContenidoHome(),

      this.cargarConfiguracionSitio()

    ]);

  }


  ngAfterViewInit(): void {
    // Progresividad: si IntersectionObserver no existe, todo permanece visible.
    if (!this.esNavegador || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const contenedor = this.elementoHost.nativeElement.querySelector<HTMLElement>('.home-container');
    if (!contenedor) return;
    const secciones = Array.from(contenedor.querySelectorAll<HTMLElement>(
      '.garden-intro, .experiences-section, .events-preview, .visit-section'
    ));
    if (!secciones.length) return;
    this.observadorSecciones = new IntersectionObserver((entradas, observador) => {
      for (const entrada of entradas) {
        if (!entrada.isIntersecting) continue;
        entrada.target.classList.add('home-seccion-visible');
        observador.unobserve(entrada.target);
      }
    }, { threshold: 0.07, rootMargin: '0px 0px 32px 0px' });
    for (const seccion of secciones) this.observadorSecciones.observe(seccion);
    contenedor.classList.add('home-interacciones-listas');
  }

  ngOnDestroy(): void {
    this.detenerIntervaloCarrusel();
    this.observadorSecciones?.disconnect();
  }


  /* =========================================================
     CONTENIDO ADMINISTRABLE
     ========================================================= */

  get heroContenido():
    ContenidoPagina {

    return this.obtenerBloque(
      'hero',
      'principal',
      {
        etiqueta:
          'Santuario Natural & Cultural',
        texto_boton_secundario:
          'Ver eventos',
        ruta_boton_secundario:
          '/eventos'
      }
    );

  }


  get introduccionContenido():
    ContenidoPagina {

    return this.obtenerBloque(
      'introduccion',
      'principal',
      {
        etiqueta:
          'NATURALEZA & CONSERVACIÓN',
        titulo:
          'Descubre el Jardín Botánico de Teya',
        texto:
          'Un espacio dedicado a la apreciación de la naturaleza, el conocimiento botánico y la conservación de especies, integrado al entorno histórico de Hacienda Teya.',
        texto_secundario:
          'Recorre sus espacios, conoce sus colecciones y descubre la diversidad vegetal que forma parte de este santuario.',
        imagen_url:
          'assets/J.jpg',
        texto_boton:
          'Conocer más sobre el jardín',
        ruta_boton:
          '/jardin'
      }
    );

  }


  get experienciasContenido():
    ContenidoPagina {

    return this.obtenerBloque(
      'experiencias',
      'encabezado',
      {
        etiqueta:
          'VIVE TEYA',
        titulo:
          'Experiencias',
        texto:
          'Descubre distintas formas de conectar con la naturaleza, la cultura y la tradición de Teya.',
        texto_boton:
          'Ver todas las experiencias',
        ruta_boton:
          '/experiencias'
      }
    );

  }


  get eventosContenido():
    ContenidoPagina {

    return this.obtenerBloque(
      'eventos',
      'encabezado',
      {
        etiqueta:
          'AGENDA TEYA',
        titulo:
          'Próximos eventos',
        texto_boton:
          'Ver agenda completa',
        ruta_boton:
          '/eventos',
        metadata: {
          etiqueta_tarjeta:
            'Próximo evento',
          texto_sin_eventos:
            'No hay próximos eventos destacados en este momento.'
        }
      }
    );

  }


  get visitanosContenido():
    ContenidoPagina {

    return this.obtenerBloque(
      'visitanos',
      'principal',
      {
        etiqueta:
          'VISÍTANOS',
        titulo:
          'Conoce Teya',
        texto_boton:
          'Cómo llegar',
        texto_boton_secundario:
          'Contacto',
        ruta_boton_secundario:
          '/contacto'
      }
    );

  }


  get etiquetaEventoDestacado():
    string {

    return this.metadataTexto(
      this.eventosContenido,
      'etiqueta_tarjeta',
      'Próximo evento'
    );

  }


  get textoSinEventos():
    string {

    return this.metadataTexto(
      this.eventosContenido,
      'texto_sin_eventos',
      'No hay próximos eventos destacados en este momento.'
    );

  }


  private async cargarContenidoHome():
    Promise<void> {

    try {

      this.contenidoHome = await this.paginaTextos.cargar('home');

    }
    catch (error) {

      console.error(
        'No fue posible cargar el contenido administrable del Home:',
        error
      );


      this.contenidoHome =
        [];

    }

  }


  private async cargarConfiguracionSitio():
    Promise<void> {

    try {

      this.configuracionSitio =
        await this.supabaseService
          .obtenerConfiguracionSitio();

    }
    catch (error) {

      console.error(
        'No fue posible cargar la configuración general del sitio:',
        error
      );


      this.configuracionSitio =
        null;

    }

  }


  private obtenerBloque(
    seccion: string,
    clave: string,
    fallback:
      Partial<ContenidoPagina>
  ): ContenidoPagina {

    const encontrado =
      this.contenidoHome
        .find(
          bloque =>
            bloque.seccion === seccion
            && bloque.clave === clave
        );


    if (encontrado) {

      return encontrado;

    }


    return {
      id:
        `fallback-${seccion}-${clave}`,
      pagina:
        'home',
      seccion,
      clave,
      idioma:
        'es',
      etiqueta:
        fallback.etiqueta
        ?? null,
      titulo:
        fallback.titulo
        ?? null,
      subtitulo:
        fallback.subtitulo
        ?? null,
      texto:
        fallback.texto
        ?? null,
      texto_secundario:
        fallback.texto_secundario
        ?? null,
      imagen_url:
        fallback.imagen_url
        ?? null,
      texto_boton:
        fallback.texto_boton
        ?? null,
      ruta_boton:
        fallback.ruta_boton
        ?? null,
      texto_boton_secundario:
        fallback.texto_boton_secundario
        ?? null,
      ruta_boton_secundario:
        fallback.ruta_boton_secundario
        ?? null,
      orden:
        0,
      activo:
        true,
      metadata:
        fallback.metadata
        ?? {},
      created_at:
        '',
      updated_at:
        ''
    };

  }


  private metadataTexto(
    bloque: ContenidoPagina,
    clave: string,
    fallback: string
  ): string {

    const valor =
      bloque.metadata?.[clave];


    return typeof valor === 'string'
      && valor.trim()
      ? valor
      : fallback;

  }


  /* =========================================================
     BANNER ACTUAL
     ========================================================= */

  get bannerActual():
    Banner | null {

    if (
      this.banners.length === 0
    ) {

      return null;

    }


    return this.banners[
      this.bannerIndex
    ];

  }


  /* =========================================================
     BANNERS
     ========================================================= */

  private async cargarBanners():
    Promise<void> {

    try {

      this.banners =
        await this.supabaseService
          .obtenerBannersActivos();


      this.bannerIndex = 0;
      this.iniciarIntervaloCarrusel();

    }
    catch (error) {

      console.error(
        'No fue posible cargar banners:',
        error
      );


      this.banners =
        [];

    }

  }


  seleccionarBanner(indice: number): void {
    if (indice < 0 || indice >= this.banners.length) return;
    this.bannerIndex = indice;
    this.reiniciarIntervaloCarrusel();
  }

  siguienteBanner(): void {
    if (this.banners.length < 2) return;
    this.seleccionarBanner((this.bannerIndex + 1) % this.banners.length);
  }

  anteriorBanner(): void {
    if (this.banners.length < 2) return;
    this.seleccionarBanner((this.bannerIndex - 1 + this.banners.length) % this.banners.length);
  }

  pausarInteraccion(pausar: boolean): void {
    this.carruselEnInteraccion = pausar;
  }

  alternarReproduccion(): void {
    this.carruselPausado = !this.carruselPausado;
  }

  private iniciarIntervaloCarrusel(): void {
    this.detenerIntervaloCarrusel();
    if (!this.esNavegador || this.banners.length < 2) return;
    // Respeta la preferencia del sistema: no iniciar desplazamiento automático.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.carruselPausado = true;
      return;
    }
    this.intervaloCarrusel = setInterval(() => {
      if (!this.carruselPausado && !this.carruselEnInteraccion && this.banners.length > 1) {
        this.bannerIndex = (this.bannerIndex + 1) % this.banners.length;
      }
    }, 5000);
  }

  private reiniciarIntervaloCarrusel(): void {
    // Reinicia el contador sin sobrescribir una pausa elegida por el visitante.
    this.iniciarIntervaloCarrusel();
  }

  private detenerIntervaloCarrusel(): void {
    if (this.intervaloCarrusel !== null) {
      clearInterval(this.intervaloCarrusel);
      this.intervaloCarrusel = null;
    }
  }


  /* =========================================================
     EXPERIENCIAS
     ========================================================= */

  private async cargarExperiencias():
    Promise<void> {

    try {

      const experiencias:
        Experiencia[] =
          await this.supabaseService
            .obtenerExperienciasDestacadas(
              3
            );


      this.experienciasDestacadas =
        experiencias.map(
          experiencia => ({

            id:
              experiencia.id,

            titulo:
              experiencia.titulo,

            descripcion:
              experiencia.descripcion,

            imagen:
              experiencia.imagen_url
              || 'assets/J.jpg',

            ruta:
              `/experiencia/${experiencia.id}`

          })
        );

    }
    catch (error) {

      console.error(
        'No fue posible cargar experiencias destacadas:',
        error
      );


      this.experienciasDestacadas =
        [];

    }

  }


  /* =========================================================
     EVENTOS
     ========================================================= */

  private async cargarEventos():
    Promise<void> {

    this.cargandoEventos =
      true;


    try {

      const eventos:
        Evento[] =
          await this.supabaseService
            .obtenerEventosDestacados(
              3
            );


      this.eventosDestacados =
        eventos.map(
          evento => ({

            id:
              evento.id,

            titulo:
              evento.titulo,

            descripcion:
              evento.descripcion,

            horario:
              this.formatearHorario(
                evento.fecha_inicio,
                evento.fecha_fin
              ),

            precio:
              this.formatearPrecio(
                evento
              ),

            imagen:
              evento.imagen_url
              || 'assets/J.jpg'

          })
        );

    }
    catch (error) {

      console.error(
        'No fue posible cargar eventos destacados:',
        error
      );


      this.eventosDestacados =
        [];

    }
    finally {

      this.cargandoEventos =
        false;

    }

  }


  private formatearHorario(
    inicio:
      string,

    fin:
      string | null
  ): string {

    const formatter =
      new Intl.DateTimeFormat(
        'es-MX',
        {
          hour:
            '2-digit',
          minute:
            '2-digit',
          hour12:
            true,
          timeZone:
            'America/Merida'
        }
      );


    const inicioTexto =
      formatter.format(
        new Date(
          inicio
        )
      );


    if (!fin) {

      return inicioTexto;

    }


    return (
      `${inicioTexto} - `
      +
      formatter.format(
        new Date(
          fin
        )
      )
    );

  }


  private formatearPrecio(
    evento:
      Evento
  ): string {

    if (
      evento.precio_texto
    ) {

      return evento.precio_texto;

    }


    if (
      evento.precio ===
      null
    ) {

      return 'Consultar';

    }


    return new Intl.NumberFormat(
      'es-MX',
      {
        style:
          'currency',
        currency:
          evento.moneda,
        minimumFractionDigits:
          0,
        maximumFractionDigits:
          2
      }
    )
      .format(
        evento.precio
      );

  }

}
