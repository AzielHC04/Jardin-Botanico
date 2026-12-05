import {Injectable} from '@angular/core';
export interface EstadoPagoClip {estado_pago:string;confirmado:boolean;clip_estado?:string;mensaje?:string|null;}
import {SupabaseService} from './supabase.service';
@Injectable({providedIn:'root'})
export class IntegracionesService {
 constructor(private sb:SupabaseService){}
 async checkoutClip(tokenConsulta:string):Promise<string>{
  const {data,error}=await this.sb.client.functions.invoke('clip-crear-checkout',{body:{token_consulta:tokenConsulta}});
  if(error)throw error;
  if(typeof data?.url!=='string'||!data.url.startsWith('https://'))throw new Error(data?.error||'No se recibió la dirección segura de Clip.');
  const u=new URL(data.url);
  if(u.protocol !== 'https:' || u.username || u.password || (u.port && u.port !== '443') || !(u.hostname === 'payclip.com' || u.hostname.endsWith('.payclip.com')))
   throw new Error('La pasarela devolvió una dirección no admitida.');
  return data.url;
 }
 async consultarPagoClip(folio:string):Promise<EstadoPagoClip>{
  const {data,error}=await this.sb.client.functions.invoke('clip-consultar-pago',{body:{folio}});
  if(error)throw error;
  if(data?.error)throw new Error(data.error);
  if(typeof data?.confirmado!=='boolean')throw new Error('La respuesta del estado de pago no es válida.');
  return data as EstadoPagoClip;
 }
 async preguntar(pregunta:string):Promise<string>{
  const {data,error}=await this.sb.client.functions.invoke('teya-asistente',{body:{pregunta}});
  if(error)throw error;
  if(typeof data?.respuesta!=='string')throw new Error(data?.error||'Asistente no disponible.');
  return data.respuesta;
 }
}
