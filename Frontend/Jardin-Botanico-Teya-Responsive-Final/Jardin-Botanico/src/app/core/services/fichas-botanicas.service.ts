import {Injectable} from '@angular/core';
import {SupabaseService} from './supabase.service';
export interface FichaBotanica {id:string;slug:string;nombre_comun:string;nombre_cientifico:string;familia:string|null;descripcion:string;cuidados:string|null;imagen_url:string|null;activa:boolean;created_at?:string;updated_at?:string;}
@Injectable({providedIn:'root'})
export class FichasBotanicasService{
 constructor(private sb:SupabaseService){}
 async listar(soloActivas=true):Promise<FichaBotanica[]>{
  let q=this.sb.client.from('fichas_botanicas').select('*').order('nombre_comun');
  if(soloActivas)q=q.eq('activa',true);
  const {data,error}=await q;if(error)throw error;return data??[];
 }
 async porSlug(slug:string):Promise<FichaBotanica|null>{
  const {data,error}=await this.sb.client.from('fichas_botanicas').select('*').eq('slug',slug).eq('activa',true).maybeSingle();
  if(error)throw error;return data;
 }
 async guardar(ficha:Partial<FichaBotanica>):Promise<void>{
  const payload={slug:ficha.slug,nombre_comun:ficha.nombre_comun,nombre_cientifico:ficha.nombre_cientifico,
   familia:ficha.familia||null,descripcion:ficha.descripcion,cuidados:ficha.cuidados||null,
   imagen_url:ficha.imagen_url||null,activa:!!ficha.activa};
  const {error}=ficha.id?await this.sb.client.from('fichas_botanicas').update(payload).eq('id',ficha.id):
   await this.sb.client.from('fichas_botanicas').insert(payload);
  if(error)throw error;
 }
 async borrar(id:string):Promise<void>{const {error}=await this.sb.client.from('fichas_botanicas').delete().eq('id',id);if(error)throw error;}
}
