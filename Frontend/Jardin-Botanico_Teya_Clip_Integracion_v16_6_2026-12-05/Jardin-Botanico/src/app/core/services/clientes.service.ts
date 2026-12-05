import {Injectable} from '@angular/core';
import {SupabaseService} from './supabase.service';
@Injectable({providedIn:'root'})
export class ClientesService {
 constructor(private sb:SupabaseService){}
 async registrarse(nombre:string,email:string,password:string):Promise<boolean>{
   const {data,error}=await this.sb.client.auth.signUp({email,password,
     options:{data:{nombre,acepta_terminos:true,version_terminos:'base-2026-12-04'},emailRedirectTo:window.location.origin+'/mi-cuenta'}});
   if(error)throw error;return !!data.session;
 }
 async entrar(email:string,password:string):Promise<void>{
   const {error}=await this.sb.client.auth.signInWithPassword({email,password});if(error)throw error;
 }
 async recuperar(email:string):Promise<void>{
   const {error}=await this.sb.client.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+'/cuenta'});
   if(error)throw error;
 }
 async cambiarPassword(password:string):Promise<void>{
   const {error}=await this.sb.client.auth.updateUser({password});if(error)throw error;
 }
 /** Verifica la contraseña actual antes de actualizarla; aplica a visitantes y personal administrativo. */
 async cambiarPasswordConVerificacion(actual:string,nueva:string):Promise<void>{
   const {data:{user},error:sesionError}=await this.sb.client.auth.getUser();
   if(sesionError || !user?.email)throw new Error('Tu sesión ha caducado. Inicia sesión nuevamente.');
   if(nueva.length<8)throw new Error('La nueva contraseña debe tener al menos 8 caracteres.');
   if(actual===nueva)throw new Error('La nueva contraseña debe ser distinta de la actual.');
   const {error:verificacionError}=await this.sb.client.auth.signInWithPassword({email:user.email,password:actual});
   if(verificacionError)throw new Error('La contraseña actual no es correcta.');
   const {error}=await this.sb.client.auth.updateUser({password:nueva});
   if(error)throw error;
 }
 async correoActual():Promise<string>{ const {data:{user}}=await this.sb.client.auth.getUser();return user?.email??''; }
 async miPerfil():Promise<{id:string;nombre:string;telefono:string|null}|null>{
   const {data:{user}}=await this.sb.client.auth.getUser();if(!user)return null;
   const {data,error}=await this.sb.client.from('perfiles_usuario').select('id,nombre,telefono').eq('id',user.id).maybeSingle();
   if(error)throw error;return data;
 }
 async guardarPerfil(nombre:string,telefono:string):Promise<void>{
   const {data:{user}}=await this.sb.client.auth.getUser();if(!user)throw new Error('Debes iniciar sesión.');
   const {error}=await this.sb.client.from('perfiles_usuario').upsert({id:user.id,nombre,telefono});
   if(error)throw error;
 }
 async salir():Promise<void>{const {error}=await this.sb.client.auth.signOut();if(error)throw error;}
}
