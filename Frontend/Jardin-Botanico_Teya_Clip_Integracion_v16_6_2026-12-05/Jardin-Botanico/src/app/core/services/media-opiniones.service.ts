import {Injectable} from '@angular/core';import {SupabaseService} from './supabase.service';
export interface VideoExterno {id:string;evento_id:string|null;experiencia_id:string|null;titulo:string;url:string;orden:number;activo:boolean;}
export interface Opinion {id:string;usuario_id:string;experiencia_id:string;estrellas:number;comentario:string;estado:'pendiente'|'aprobada'|'rechazada';created_at:string;}
@Injectable({providedIn:'root'})
export class MediaOpinionesService{
 constructor(private sb:SupabaseService){}
 async videos(entidad:'evento'|'experiencia',id:string):Promise<VideoExterno[]>{
  const campo=entidad==='evento'?'evento_id':'experiencia_id';
  const {data,error}=await this.sb.client.from('recursos_multimedia').select('*').eq(campo,id).eq('activo',true).order('orden');
  if(error)throw error;return data??[];
 }
 async todosVideos():Promise<VideoExterno[]>{
  const {data,error}=await this.sb.client.from('recursos_multimedia').select('*').order('orden');
  if(error)throw error;return data??[];
 }
 async guardarVideo(video:Partial<VideoExterno>):Promise<void>{
  const payload={evento_id:video.evento_id||null,experiencia_id:video.experiencia_id||null,
   titulo:video.titulo,url:video.url,orden:video.orden??0,activo:video.activo??true};
  const {error}=video.id?await this.sb.client.from('recursos_multimedia').update(payload).eq('id',video.id):
   await this.sb.client.from('recursos_multimedia').insert(payload);
  if(error)throw error;
 }
 async eliminarVideo(id:string):Promise<void>{const {error}=await this.sb.client.from('recursos_multimedia').delete().eq('id',id);if(error)throw error;}
 async comentarios(experienciaId:string):Promise<Opinion[]>{
  const {data,error}=await this.sb.client.from('opiniones').select('id,usuario_id,experiencia_id,estrellas,comentario,estado,created_at')
  .eq('experiencia_id',experienciaId).eq('estado','aprobada').order('created_at',{ascending:false});
  if(error)throw error;return data??[];
 }
 async publicarOpinion(experienciaId:string,estrellas:number,comentario:string):Promise<void>{
  const {data:{user}}=await this.sb.client.auth.getUser();if(!user)throw new Error('Inicia sesión para publicar una opinión.');
  const {error}=await this.sb.client.from('opiniones').insert({usuario_id:user.id,experiencia_id:experienciaId,estrellas,comentario,estado:'pendiente'});
  if(error)throw error;
 }
 async todasOpiniones():Promise<Opinion[]>{
  const {data,error}=await this.sb.client.from('opiniones').select('id,usuario_id,experiencia_id,estrellas,comentario,estado,created_at').order('created_at',{ascending:false});
  if(error)throw error;return data??[];
 }
 async moderar(id:string,estado:'aprobada'|'rechazada'):Promise<void>{
  const {error}=await this.sb.client.from('opiniones').update({estado}).eq('id',id);if(error)throw error;
 }
}
