import {CommonModule} from '@angular/common';import {Component,OnInit} from '@angular/core';import {FormsModule} from '@angular/forms';import {RouterLink} from '@angular/router';
import {SupabaseService} from '../../core/services/supabase.service';import {MediaOpinionesService,VideoExterno} from '../../core/services/media-opiniones.service';
@Component({selector:'app-admin-multimedia',standalone:true,imports:[CommonModule,FormsModule,RouterLink],templateUrl:'./admin-multimedia.component.html',styleUrl:'./admin-multimedia.component.css'})
export class AdminMultimediaComponent implements OnInit {
 videos:VideoExterno[]=[];eventos:Array<{id:string;titulo:string}>=[];experiencias:Array<{id:string;titulo:string}>=[];
 tipo:'evento'|'experiencia'='evento';elementoId='';titulo='';url='';activo=true;orden=0;error='';mensaje='';ocupado=false;
 constructor(private sb:SupabaseService,private api:MediaOpinionesService){}
 async ngOnInit():Promise<void>{try{
  const [eventos,experiencias,videos]=await Promise.all([this.sb.obtenerEventosActivos(),this.sb.obtenerExperienciasActivas(),this.api.todosVideos()]);
  this.eventos=eventos;this.experiencias=experiencias;this.videos=videos;
 }catch(e){this.error=String(e);}}
 async guardar():Promise<void>{this.ocupado=true;this.error='';this.mensaje='';try{
  const u=new URL(this.url);if(u.protocol!=='https:'||!['youtube.com','www.youtube.com','youtu.be','vimeo.com','www.vimeo.com'].includes(u.hostname))throw new Error('Sólo se admiten enlaces HTTPS de YouTube o Vimeo.');
  if(!this.elementoId||!this.titulo.trim())throw new Error('Selecciona la publicación e indica un título.');
  await this.api.guardarVideo({evento_id:this.tipo==='evento'?this.elementoId:null,experiencia_id:this.tipo==='experiencia'?this.elementoId:null,titulo:this.titulo.trim(),url:this.url,orden:this.orden,activo:this.activo});
  this.videos=await this.api.todosVideos();this.titulo='';this.url='';this.mensaje='Video registrado.';
 }catch(e){this.error=String(e);}finally{this.ocupado=false;}}
 async eliminar(v:VideoExterno):Promise<void>{if(!confirm('¿Eliminar video?'))return;try{await this.api.eliminarVideo(v.id);this.videos=await this.api.todosVideos();}catch(e){this.error=String(e);}}
}
