import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MediaOpinionesService, Opinion } from '../../core/services/media-opiniones.service';
import { SupabaseService } from '../../core/services/supabase.service';

@Component({
  selector: 'app-opiniones-experiencia',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './opiniones-experiencia.component.html',
  styleUrl: './opiniones-experiencia.component.css'
})
export class OpinionesExperienciaComponent implements OnChanges {
  @Input() experienciaId: string | undefined | null = null;
  opiniones: Opinion[] = [];
  logueado = false;
  estrellas = 5;
  comentario = '';
  error = '';
  mensaje = '';
  ocupado = false;

  constructor(private api: MediaOpinionesService, private sb: SupabaseService) {}

  async ngOnChanges(): Promise<void> {
    if (!this.experienciaId) return;
    this.error = '';
    this.mensaje = '';
    try {
      const [opiniones, { data: { user } }] = await Promise.all([
        this.api.comentarios(this.experienciaId),
        this.sb.client.auth.getUser()
      ]);
      this.opiniones = opiniones;
      this.logueado = !!user;
    } catch {
      this.error = 'Las opiniones no están disponibles en este momento.';
    }
  }

  async publicar(): Promise<void> {
    const comentario = this.comentario.trim();
    if (!this.experienciaId || this.ocupado) return;
    this.error = '';
    this.mensaje = '';
    if (comentario.length < 5 || comentario.length > 1000 || this.estrellas < 1 || this.estrellas > 5) {
      this.error = 'Escribe una opinión de 5 a 1000 caracteres y selecciona una calificación válida.';
      return;
    }
    this.ocupado = true;
    try {
      await this.api.publicarOpinion(this.experienciaId, this.estrellas, comentario);
      this.comentario = '';
      this.mensaje = '¡Gracias por compartir tu experiencia! Hemos recibido tu opinión. Se publicará cuando verifiquemos que cumple nuestras normas de convivencia. Valoramos tanto los comentarios positivos como las sugerencias de mejora.';
    } catch (error: unknown) {
      // No mostrar detalles internos de la base de datos al visitante.
      console.error('No se pudo publicar la opinión:', error);
      const detalle = error && typeof error === 'object'
        ? error as { code?: string; status?: number; message?: string }
        : {};
      if (detalle.code === '23505') {
        this.error = 'Ya compartiste una opinión sobre esta experiencia. Actualmente se permite una opinión por persona y experiencia.';
      } else if (detalle.code === '23514') {
        this.error = 'No pudimos guardar tu opinión porque no cumple una regla de validación del sistema. Si tiene entre 5 y 1000 caracteres, contacta al personal para que revisen el problema.';
      } else if (detalle.message === 'Inicia sesión para publicar una opinión.' || detalle.status === 401) {
        this.logueado = false;
        this.error = 'Tu sesión ha terminado. Inicia sesión nuevamente para publicar tu opinión.';
      } else if (detalle.code === '42501' || detalle.status === 403) {
        this.error = 'No tienes autorización para publicar la opinión en este momento. Vuelve a iniciar sesión o contacta al personal.';
      } else if (detalle.code === '23503') {
        this.error = 'La experiencia ya no está disponible. Regresa al catálogo e inténtalo de nuevo.';
      } else {
        this.error = 'No pudimos enviar tu opinión. Inténtalo nuevamente; si el problema continúa, contacta al personal.';
      }
    } finally {
      this.ocupado = false;
    }
  }
}
