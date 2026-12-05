import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { SupabaseService } from '../../core/services/supabase.service';
import { ConfiguracionSitio } from '../../core/models/configuracion-sitio.model';
import { PaginaTextosService } from '../../core/services/pagina-textos.service';
import { ContenidoPagina } from '../../core/models/contenido-pagina.model';

@Component({
  selector: 'app-contacto', standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './contacto.component.html',
  styleUrl: './contacto.component.css'
})
export class ContactoComponent implements OnInit {
  bloquesPagina: ContenidoPagina[] = [];
  infoJardin: ConfiguracionSitio | null = null;
  mapaEmbedUrl: SafeResourceUrl | null = null;
  cargando = true;
  errorCarga = false;

  constructor(
    private supabaseService: SupabaseService,
    private sanitizer: DomSanitizer,
    public textosPagina: PaginaTextosService
  ) {}

  txt(seccion: string, campo: 'etiqueta' | 'titulo' | 'texto' | 'texto_secundario', defecto: string): string {
    return this.textosPagina.campo(this.bloquesPagina, seccion, campo, defecto);
  }

  async ngOnInit(): Promise<void> {
    void this.cargarTextosPagina();
    await this.cargarConfiguracion();
  }

  private async cargarTextosPagina(): Promise<void> {
    try { this.bloquesPagina = await this.textosPagina.cargar('contacto'); }
    catch (error) { console.warn('Contenido de Contacto no disponible:', error); }
  }

  async cargarConfiguracion(): Promise<void> {
    this.cargando = true;
    this.errorCarga = false;
    try {
      this.infoJardin = await this.supabaseService.obtenerConfiguracionSitio();
      this.mapaEmbedUrl = this.resolverMapaEmbebido(this.infoJardin);
    } catch (error) {
      console.error('No se pudo cargar la información de contacto:', error);
      this.errorCarga = true;
      this.infoJardin = null;
      this.mapaEmbedUrl = null;
    } finally { this.cargando = false; }
  }

  /**
   * Admitimos las URLs de inserción que Google Maps proporciona en distintas
   * versiones de su interfaz. Un enlace para compartir no siempre se puede
   * insertar directamente: en ese caso se construye un mapa con la dirección
   * administrada, sin exponer URLs arbitrarias en un iframe.
   */
  private resolverMapaEmbebido(configuracion: ConfiguracionSitio): SafeResourceUrl | null {
    const configurado = this.extraerUrlMapa(configuracion.mapa_embed_url);
    if (configurado) return this.sanitizer.bypassSecurityTrustResourceUrl(configurado);

    // Algunos sitios antiguos sólo guardaron el enlace de ubicación general.
    const enlaceGeneral = this.extraerUrlMapa(configuracion.google_maps_url);
    if (enlaceGeneral) return this.sanitizer.bypassSecurityTrustResourceUrl(enlaceGeneral);

    // El campo dirección permanece editable desde el administrador.
    const direccion = [configuracion.direccion, configuracion.referencia]
      .map(valor => (valor || '').trim())
      .filter(Boolean).join(', ');
    if (!direccion) return null;

    const url = `https://maps.google.com/maps?q=${encodeURIComponent(direccion)}&output=embed`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  private extraerUrlMapa(valor: string | null): string | null {
    if (!valor?.trim()) return null;
    // El administrador puede haber pegado el código HTML completo de Maps.
    const iframeSrc = valor.match(/<iframe\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i);
    const texto = (iframeSrc?.[1] || valor).trim().replace(/&amp;/g, '&');
    try {
      const url = new URL(texto);
      const host = url.hostname.toLowerCase();
      if (url.protocol !== 'https:' ||
          !['www.google.com', 'google.com', 'maps.google.com'].includes(host)) return null;

      // URL oficial de iframe: /maps/embed?pb=...
      if (url.pathname.startsWith('/maps/embed')) return url.toString();

      // Formato clásico de inserción: /maps?q=...&output=embed
      if ((url.pathname === '/maps' || url.pathname === '/maps/') &&
          url.searchParams.get('output') === 'embed') return url.toString();

      // Enlace compartido con búsqueda explícita: lo convertimos a formato embed.
      const consulta = url.searchParams.get('q') || url.searchParams.get('query');
      if (consulta && (url.pathname === '/maps' || url.pathname === '/maps/')) {
        return `https://maps.google.com/maps?q=${encodeURIComponent(consulta)}&output=embed`;
      }
    } catch { /* Una URL de uso externo no necesariamente es incrustable. */ }
    return null;
  }

  get mapsUrl(): string | null {
    const valor = this.infoJardin?.google_maps_url;
    if (!valor) return null;
    try {
      const url = new URL(valor);
      return ['https:', 'http:'].includes(url.protocol) ? url.toString() : null;
    } catch { return null; }
  }

  get telefonoUrl(): string | null {
    const limpio = (this.infoJardin?.telefono || '').replace(/[^\d+]/g, '');
    return limpio && /^\+?\d{7,15}$/.test(limpio) ? `tel:${limpio}` : null;
  }

  get whatsappUrl(): string | null {
    const numero = (this.infoJardin?.whatsapp || '').replace(/\D/g, '');
    return numero.length >= 10 && numero.length <= 15 ? `https://wa.me/${numero}` : null;
  }

  get emailUrl(): string | null {
    const correo = (this.infoJardin?.email || '').trim();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) ? `mailto:${correo}` : null;
  }
}
