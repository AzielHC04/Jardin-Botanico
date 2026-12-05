import { Injectable } from '@angular/core';
import { SupabaseService, NuevaReservaPublica } from './supabase.service';

export interface ReservaEmitida {folio:string;token_consulta:string;estado:string;estado_pago:string;}
export interface TicketReserva {
 folio:string;evento:string;fecha:string;nombre:string;email:string;personas:number;
 estado:string;estado_pago:string;estado_acceso:string;token_qr:string|null;
 monto_total:number;moneda:string;expira_en:string|null;
}
@Injectable({providedIn:'root'})
export class ReservasAvanzadasService {
 constructor(private sb:SupabaseService){}
 async crear(reserva:NuevaReservaPublica):Promise<ReservaEmitida>{
   const {data: {user}, error: errorSesion} = await this.sb.client.auth.getUser();
   if (errorSesion || !user) throw new Error('Debes iniciar sesión para realizar una reserva.');
   const {data,error}=await this.sb.client.rpc('registrar_reserva_segura',{
     p_evento_id:reserva.evento_id,p_nombre:reserva.nombre,p_email:reserva.email,
     p_telefono:reserva.telefono,p_cantidad:reserva.cantidad_personas,p_mensaje:reserva.mensaje
   });
   if(error)throw error;
   if(!Array.isArray(data)||!data[0])throw new Error('La reserva no devolvió confirmación.');
   return data[0] as ReservaEmitida;
 }
 async cupo(eventoId:string):Promise<number|null>{
   const {data,error}=await this.sb.client.rpc('cupo_disponible',{p_evento_id:eventoId});
   if(error)throw error;return data as number|null;
 }
 async ticket(token:string):Promise<TicketReserva|null>{
   const {data,error}=await this.sb.client.rpc('consultar_ticket',{p_token:token});
   if(error)throw error;return data as TicketReserva|null;
 }
 async propias():Promise<Array<{folio:string;token_consulta:string;estado:string;estado_pago:string;created_at:string}>>{
   const {data:{user},error:authError}=await this.sb.client.auth.getUser();
   if(authError||!user)return [];
   const {data,error}=await this.sb.client.from('reservas')
     .select('folio,token_consulta,estado,estado_pago,created_at')
     .eq('usuario_id',user.id).order('created_at',{ascending:false});
   if(error)throw error;return data??[];
 }
 async validar(qr:string):Promise<{valido:boolean;motivo?:string;folio?:string;nombre?:string;personas?:number;evento?:string}>{
   const {data,error}=await this.sb.client.rpc('validar_acceso_qr',{p_token:qr});
   if(error)throw error;return data as {valido:boolean;motivo?:string;folio?:string;nombre?:string;personas?:number;evento?:string};
 }
}
