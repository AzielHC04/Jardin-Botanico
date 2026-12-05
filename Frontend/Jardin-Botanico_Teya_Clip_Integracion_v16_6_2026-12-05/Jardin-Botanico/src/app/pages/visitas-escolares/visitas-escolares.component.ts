import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { SolicitudesEscolaresService } from '../../core/services/solicitudes-escolares.service';
import { PAGINAS_EDITABLES, SeccionEditable } from '../../core/config/paginas-editables';
import { ContenidoPagina } from '../../core/models/contenido-pagina.model';
import { ContenidoPaginasService } from '../../core/services/contenido-paginas.service';

@Component({
  selector: 'app-visitas-escolares',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './visitas-escolares.component.html',
  styleUrl: './visitas-escolares.component.css'
})
export class VisitasEscolaresComponent implements OnInit {
  @ViewChild('destinoPaquetes') destinoPaquetes?: ElementRef<HTMLElement>;
  @ViewChild('destinoSolicitud') destinoSolicitud?: ElementRef<HTMLElement>;

  irA(seccion: 'paquetes' | 'solicitud'): void {
    const destino = seccion === 'paquetes' ? this.destinoPaquetes : this.destinoSolicitud;
    const elemento = destino?.nativeElement;
    if (!elemento) return;
    const reducirMovimiento = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    elemento.scrollIntoView({ behavior: reducirMovimiento ? 'auto' : 'smooth', block: 'start' });
    elemento.focus({ preventScroll: true });
  }

  private readonly catalogo = PAGINAS_EDITABLES.find(x => x.pagina === 'visitas-escolares')!;
  private bloques: ContenidoPagina[] = [];
  private preciosEs: ContenidoPagina[] = [];
  readonly areas = ['orquideas', 'epifitario', 'acuatico', 'recorridos'];
  readonly paquetes = ['visita-botanica', 'experiencia-educativa'];
  readonly condiciones = [
    'minimo', 'reservacion', 'anticipo', 'supervision',
    'autorizaciones', 'cuidado', 'modificaciones', 'seguridad'
  ];
  sesionIniciada = false;
  enviando = false;
  resultadoFolio = '';
  errorSolicitud = '';
  archivo: File | null = null;
  solicitud = {institucion:'',email:'',fecha_preferida:'',paquete:''};
  cargando = true;
  aviso = '';

  constructor(
    private readonly contenido: ContenidoPaginasService,
    private readonly auth: AuthService,
    private readonly solicitudesApi: SolicitudesEscolaresService
  ) {}

  ngOnInit(): void { void this.cargarContenido(); void this.consultarSesion(); }
  private async consultarSesion(): Promise<void> {
    const usuario=await this.auth.obtenerUsuarioActual();
    this.sesionIniciada=!!usuario;
    if(usuario?.email) this.solicitud.email=usuario.email;
  }
  seleccionarArchivo(event: Event): void {
    const input=event.target as HTMLInputElement;
    const archivo=input.files?.[0] ?? null;
    this.errorSolicitud='';
    if(archivo && (archivo.size > 5*1024*1024 || !['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(archivo.type))) {
      this.errorSolicitud='Selecciona un archivo PDF o DOCX de hasta 5 MB.';
      input.value='';this.archivo=null;return;
    }
    this.archivo=archivo;
  }
  async enviarSolicitud(): Promise<void> {
    if (this.enviando || !this.sesionIniciada) return;
    if (!this.archivo) { this.errorSolicitud='Es obligatorio adjuntar el formato oficial completado y firmado.'; return; }
    this.enviando=true;this.errorSolicitud='';this.resultadoFolio='';
    try {
      const datos=this.solicitud;
      const folio=await this.solicitudesApi.enviar({
        institucion:datos.institucion.trim(),email:datos.email.trim(),
        fecha_preferida:datos.fecha_preferida || null,paquete:datos.paquete
      },this.archivo);
      this.resultadoFolio=folio;
      this.solicitud={institucion:'',email:datos.email,fecha_preferida:'',paquete:''};
      this.archivo=null;
    } catch (e) { this.errorSolicitud=e instanceof Error?e.message:'No se pudo enviar la solicitud.'; }
    finally {this.enviando=false;}
  }

  private async cargarContenido(): Promise<void> {
    this.cargando = true;
    this.aviso = '';
    try {
      const es = await this.contenido.obtenerPagina('visitas-escolares', 'es');
      this.preciosEs = es;
      this.bloques = es;
    } catch {
      // El texto institucional incluido en el proyecto se conserva como respaldo.
      this.bloques = [];
      this.preciosEs = [];
      this.aviso = 'Mostrando la información institucional disponible en el sitio.';
    } finally {
      this.cargando = false;
    }
  }

  private definicion(seccion: string, clave: string): SeccionEditable | undefined {
    return this.catalogo.secciones.find(x => x.seccion === seccion && x.clave === clave);
  }

  imagenHero(): string {
    return this.bloques.find(x => x.seccion === 'hero' && x.clave === 'principal')?.imagen_url?.trim() || 'assets/jardin.jpg';
  }

  texto(seccion: string, clave: string, campo: 'titulo'|'etiqueta'|'texto'|'texto_secundario'): string {
    const actual = this.bloques.find(x => x.seccion === seccion && x.clave === clave);
    const respaldo = this.definicion(seccion, clave);
    return (actual?.[campo] ?? respaldo?.[campo] ?? '').trim();
  }

  lineas(seccion: string, clave: string): string[] {
    return this.texto(seccion, clave, 'texto')
      .split(/\r?\n/)
      .map(x => x.trim())
      .filter(Boolean);
  }

  precio(clave: string): string {
    const fila = this.preciosEs.find(x => x.seccion === 'paquetes' && x.clave === clave);
    const valor = Number(fila?.metadata?.['precio_mxn'] ?? this.definicion('paquetes', clave)?.precio_mxn ?? 0);
    return new Intl.NumberFormat('es-MX', {
      style: 'currency', currency: 'MXN', minimumFractionDigits: 2
    }).format(Number.isFinite(valor) ? valor : 0);
  }
}
