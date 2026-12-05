import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { SupabaseService } from './supabase.service';

export interface PendientesAdmin { opiniones: number | null; reservas: number | null; solicitudesEscolares: number | null; }

/** Indicadores consultados con los permisos RLS de la sesión actual. */
@Injectable({ providedIn: 'root' })
export class PendientesAdminService {
  private readonly estado = new BehaviorSubject<PendientesAdmin>({ opiniones: null, reservas: null, solicitudesEscolares: null });
  readonly pendientes$ = this.estado.asObservable();
  private generacion = 0;

  constructor(private readonly sb: SupabaseService) {}

  async actualizar(incluirReservas = true): Promise<void> {
    const actual = ++this.generacion;
    const cliente = this.sb.client;
    const consultas = await Promise.allSettled([
      cliente.from('opiniones').select('id', { count: 'exact', head: true }).eq('estado', 'pendiente'),
      incluirReservas ? cliente.from('reservas').select('id', { count: 'exact', head: true }).eq('estado', 'pendiente') : Promise.resolve(null),
      incluirReservas ? cliente.from('solicitudes_escolares').select('id', { count: 'exact', head: true }).eq('estado', 'pendiente') : Promise.resolve(null)
    ]);
    if (actual !== this.generacion) return;
    const conteos: PendientesAdmin = { opiniones: null, reservas: null, solicitudesEscolares: null };
    const o = consultas[0];
    if (o.status === 'fulfilled' && o.value && !o.value.error) conteos.opiniones = o.value.count ?? 0;
    const r = consultas[1];
    if (incluirReservas && r.status === 'fulfilled' && r.value && !r.value.error) conteos.reservas = r.value.count ?? 0;
    const e = consultas[2];
    if (incluirReservas && e.status === 'fulfilled' && e.value && !e.value.error) conteos.solicitudesEscolares = e.value.count ?? 0;
    this.estado.next(conteos);
  }

  limpiar(): void {
    this.generacion++;
    this.estado.next({ opiniones: null, reservas: null, solicitudesEscolares: null });
  }
}
