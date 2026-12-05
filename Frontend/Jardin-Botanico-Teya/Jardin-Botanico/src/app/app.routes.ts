import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';
import { clienteGuard } from './core/guards/cliente.guard';
import { sesionGuard } from './core/guards/sesion.guard';

/**
 * Carga diferida por pantalla: el bundle inicial no incluye todos los
 * editores administrativos, galerías, paneles ni librerías de QR.
 * Los guards siguen aplicándose antes de activar cada ruta protegida.
 */
export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },

  // Sitio público
  { path: 'home', loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent) },
  { path: 'experiencias', loadComponent: () => import('./pages/experiencias/experiencias.component').then(m => m.ExperienciasComponent) },
  { path: 'experiencia/:id', loadComponent: () => import('./pages/experiencia-detalle/experiencia-detalle.component').then(m => m.ExperienciaDetalleComponent) },
  { path: 'eventos', loadComponent: () => import('./pages/eventos/eventos.component').then(m => m.EventosComponent) },
  { path: 'jardin', loadComponent: () => import('./pages/jardin/jardin.component').then(m => m.JardinComponent) },
  { path: 'visitas-escolares', loadComponent: () => import('./pages/visitas-escolares/visitas-escolares.component').then(m => m.VisitasEscolaresComponent) },
  { path: 'legal/terminos', loadComponent: () => import('./pages/legal/legal.component').then(m => m.LegalComponent), data: { tipo: 'terminos' } },
  { path: 'legal/privacidad', loadComponent: () => import('./pages/legal/legal.component').then(m => m.LegalComponent), data: { tipo: 'privacidad' } },
  { path: 'legal/cookies', loadComponent: () => import('./pages/legal/legal.component').then(m => m.LegalComponent), data: { tipo: 'cookies' } },
  { path: 'legal/cancelaciones', loadComponent: () => import('./pages/legal/legal.component').then(m => m.LegalComponent), data: { tipo: 'cancelaciones' } },
  { path: 'contacto', loadComponent: () => import('./pages/contacto/contacto.component').then(m => m.ContactoComponent) },
  { path: 'reserva/:id', loadComponent: () => import('./pages/reserva-detalle/reserva-detalle.component').then(m => m.ReservaDetalleComponent) },
  { path: 'gastronomia', redirectTo: 'experiencias', pathMatch: 'full' },

  // Autenticación y cuenta de visitantes
  { path: 'cuenta', loadComponent: () => import('./pages/cuenta-acceso/cuenta-acceso.component').then(m => m.CuentaAccesoComponent) },
  { path: 'pago/resultado', loadComponent: () => import('./pages/pago-resultado.component').then(m => m.PagoResultadoComponent) },
  { path: 'seguridad', loadComponent: () => import('./pages/seguridad-cuenta/seguridad-cuenta.component').then(m => m.SeguridadCuentaComponent), canActivate: [sesionGuard] },
  { path: 'mi-cuenta', loadComponent: () => import('./pages/mi-cuenta/mi-cuenta.component').then(m => m.MiCuentaComponent), canActivate: [clienteGuard] },
  { path: 'ticket/:token', loadComponent: () => import('./pages/ticket-reserva/ticket-reserva.component').then(m => m.TicketReservaComponent) },
  { path: 'flora', loadComponent: () => import('./pages/flora-catalogo/flora-catalogo.component').then(m => m.FloraCatalogoComponent) },
  { path: 'flora/:slug', loadComponent: () => import('./pages/flora-ficha/flora-ficha.component').then(m => m.FloraFichaComponent) },

  // Una sola pantalla de acceso para visitantes y administradores.
  { path: 'admin/login', redirectTo: '/cuenta', pathMatch: 'full' },

  // Administración: layout persistente y protección también al cambiar de módulo.
  {
    path: 'admin',
    loadComponent: () => import('./pages/admin-layout/admin-layout.component').then(m => m.AdminLayoutComponent),
    canActivate: [adminGuard],
    canActivateChild: [adminGuard],
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent) },
      { path: 'seguridad', loadComponent: () => import('./pages/seguridad-cuenta/seguridad-cuenta.component').then(m => m.SeguridadCuentaComponent) },
      { path: 'reservas', loadComponent: () => import('./pages/admin-reservas/admin-reservas.component').then(m => m.AdminReservasComponent) },
      { path: 'eventos', loadComponent: () => import('./pages/admin-eventos/admin-eventos.component').then(m => m.AdminEventosComponent) },
      { path: 'eventos/galerias', loadComponent: () => import('./pages/admin-evento-galeria/admin-evento-galeria.component').then(m => m.AdminEventoGaleriaComponent) },
      { path: 'eventos/:id/galeria', loadComponent: () => import('./pages/admin-evento-galeria/admin-evento-galeria.component').then(m => m.AdminEventoGaleriaComponent) },
      { path: 'experiencias', loadComponent: () => import('./pages/admin-experiencias/admin-experiencias.component').then(m => m.AdminExperienciasComponent) },
      { path: 'contenido', loadComponent: () => import('./pages/admin-contenido/admin-contenido.component').then(m => m.AdminContenidoComponent) },
      { path: 'contenido/home', loadComponent: () => import('./pages/admin-home-contenido/admin-home-contenido.component').then(m => m.AdminHomeContenidoComponent) },
      { path: 'contenido/paginas/:pagina', loadComponent: () => import('./pages/admin-paginas/admin-paginas.component').then(m => m.AdminPaginasComponent) },
      { path: 'jardin', loadComponent: () => import('./pages/admin-jardin/admin-jardin.component').then(m => m.AdminJardinComponent) },
      { path: 'validar-qr', loadComponent: () => import('./pages/admin-validar-qr/admin-validar-qr.component').then(m => m.AdminValidarQrComponent) },
      { path: 'fichas', loadComponent: () => import('./pages/admin-fichas/admin-fichas.component').then(m => m.AdminFichasComponent) },
      { path: 'multimedia', loadComponent: () => import('./pages/admin-multimedia/admin-multimedia.component').then(m => m.AdminMultimediaComponent) },
      { path: 'solicitudes-escolares', loadComponent: () => import('./pages/admin-solicitudes-escolares/admin-solicitudes-escolares.component').then(m => m.AdminSolicitudesEscolaresComponent) },
      { path: 'opiniones', loadComponent: () => import('./pages/admin-opiniones/admin-opiniones.component').then(m => m.AdminOpinionesComponent) }
    ]
  },

  { path: '**', redirectTo: 'home' }
];
