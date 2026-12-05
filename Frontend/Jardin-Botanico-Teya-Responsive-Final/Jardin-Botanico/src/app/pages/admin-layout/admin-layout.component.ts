import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { NavigationEnd } from '@angular/router';
import { filter, interval, Subscription } from 'rxjs';
import { PendientesAdminService, PendientesAdmin } from '../../core/services/pendientes-admin.service';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService, PerfilAdmin } from '../../core/services/auth.service';

interface EnlaceAdmin { titulo: string; ruta: string; icono: string; soloAdmin?: boolean; }
interface GrupoAdmin { titulo: string; enlaces: EnlaceAdmin[]; }

@Component({
  selector: 'app-admin-layout', standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './admin-layout.component.html', styleUrl: './admin-layout.component.css'
})
export class AdminLayoutComponent implements OnInit, OnDestroy {
  pendientes: PendientesAdmin = {opiniones:null,reservas:null,solicitudesEscolares:null};
  private readonly suscripciones = new Subscription();
  perfil: PerfilAdmin | null = null;
  email = '';
  menuAbierto = false;
  cerrandoSesion = false;
  errorSesion = '';

  readonly grupos: GrupoAdmin[] = [
    { titulo: 'GENERAL', enlaces: [
      { titulo: 'Resumen', ruta: '/admin', icono: 'teya-icon--resumen' },
      { titulo: 'Reservas', ruta: '/admin/reservas', icono: 'teya-icon--reservas', soloAdmin: true },
      { titulo: 'Validación QR', ruta: '/admin/validar-qr', icono: 'teya-icon--qr', soloAdmin: true }
    ] },
    { titulo: 'PROGRAMACIÓN', enlaces: [
      { titulo: 'Eventos', ruta: '/admin/eventos', icono: 'teya-icon--eventos' },
      { titulo: 'Fotos de eventos', ruta: '/admin/eventos/galerias', icono: 'teya-icon--fotos' },
      { titulo: 'Experiencias', ruta: '/admin/experiencias', icono: 'teya-icon--experiencias' },
      { titulo: 'Visitas escolares', ruta: '/admin/contenido/paginas/visitas-escolares', icono: 'teya-icon--visitas' },
      { titulo: 'Solicitudes escolares', ruta: '/admin/solicitudes-escolares', icono: 'teya-icon--visitas', soloAdmin: true }
    ] },
    { titulo: 'CONTENIDO', enlaces: [
      { titulo: 'Contenido general', ruta: '/admin/contenido', icono: 'teya-icon--contenido' },
      { titulo: 'Editar Inicio', ruta: '/admin/contenido/home', icono: 'teya-icon--inicio' },
      { titulo: 'Jardín', ruta: '/admin/jardin', icono: 'teya-icon--jardin' },
      { titulo: 'Fichas botánicas', ruta: '/admin/fichas', icono: 'teya-icon--fichas' },
      { titulo: 'Multimedia', ruta: '/admin/multimedia', icono: 'teya-icon--multimedia' }
    ] },
    { titulo: 'COMUNIDAD', enlaces: [
      { titulo: 'Opiniones', ruta: '/admin/opiniones', icono: 'teya-icon--opiniones' }
    ] }
  ];

  constructor(private readonly auth: AuthService, public readonly router: Router, private readonly pendientesService: PendientesAdminService) {}
  async ngOnInit(): Promise<void> {
    const [usuario, perfil] = await Promise.all([this.auth.obtenerUsuarioActual(), this.auth.obtenerPerfilAdminActual()]);
    this.perfil = perfil;
    this.email = usuario?.email ?? '';
    this.suscripciones.add(this.pendientesService.pendientes$.subscribe(datos => this.pendientes=datos));
    this.suscripciones.add(this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => {
      void this.pendientesService.actualizar(this.perfil?.rol === 'admin');
    }));
    void this.pendientesService.actualizar(this.perfil?.rol === 'admin');
    // Refresco moderado mientras permanece abierto el panel; sin avisos intrusivos.
    this.suscripciones.add(interval(60000).subscribe(() => {
      void this.pendientesService.actualizar(this.perfil?.rol === 'admin');
    }));
  }
  get tituloPagina(): string {
    const actual = this.router.url.split('?')[0];
    if (actual.startsWith('/admin/contenido/paginas/')) {
      const nombre = actual.split('/').at(-1)?.replace(/-/g, ' ') ?? 'Página';
      return 'Editar ' + nombre.charAt(0).toUpperCase() + nombre.slice(1);
    }
    if (actual === '/admin/seguridad') return 'Seguridad de cuenta';
    if (/^\/admin\/eventos\/[^/]+\/galeria$/.test(actual)) return 'Galería del evento';
    return this.grupos.flatMap(g => g.enlaces).find(x => x.ruta === actual)?.titulo ?? 'Administración';
  }
  ngOnDestroy(): void { this.suscripciones.unsubscribe(); }
  conteo(enlace: EnlaceAdmin): number | null {
    if (enlace.ruta === '/admin/opiniones') return this.pendientes.opiniones;
    if (enlace.ruta === '/admin/reservas') return this.pendientes.reservas;
    if (enlace.ruta === '/admin/solicitudes-escolares') return this.pendientes.solicitudesEscolares;
    return null;
  }
  cerrarMenu(): void { this.menuAbierto = false; }
  puedeVer(enlace: EnlaceAdmin): boolean { return !enlace.soloAdmin || this.perfil?.rol === 'admin'; }
  async salir(): Promise<void> {
    this.cerrandoSesion = true;
    this.errorSesion = '';
    try { await this.auth.cerrarSesion(); this.pendientesService.limpiar(); await this.router.navigate(['/cuenta']); }
    catch { this.errorSesion = 'No se pudo cerrar la sesión. Inténtalo de nuevo.'; }
    finally { this.cerrandoSesion = false; }
  }
}
