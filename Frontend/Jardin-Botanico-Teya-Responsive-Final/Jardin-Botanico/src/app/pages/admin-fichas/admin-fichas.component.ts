import {CommonModule} from '@angular/common';
import {Component,OnInit} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {RouterLink} from '@angular/router';
import QRCode from 'qrcode';
import { AdminContenidoPaginasService } from '../../core/services/admin-contenido-paginas.service';
import {FichaBotanica,FichasBotanicasService} from '../../core/services/fichas-botanicas.service';
@Component({selector:'app-admin-fichas',standalone:true,imports:[CommonModule,FormsModule,RouterLink],templateUrl:'./admin-fichas.component.html',styleUrl:'./admin-fichas.component.css'})
export class AdminFichasComponent implements OnInit{
 fichas:FichaBotanica[]=[];edicion:Partial<FichaBotanica>={};qr='';error='';mensaje='';ocupado=false;subiendoImagen=false;
 constructor(private api:FichasBotanicasService,private imagenes:AdminContenidoPaginasService){}
 async ngOnInit():Promise<void>{await this.cargar();}
 async cargar():Promise<void>{try{this.fichas=await this.api.listar(false);}catch(e){this.error=String(e);}}
 editar(f?:FichaBotanica):void{this.edicion=f?{...f}:{slug:'',nombre_comun:'',nombre_cientifico:'',familia:'',descripcion:'',cuidados:'',imagen_url:'',activa:false};this.qr='';this.error='';}
 generarSlug():void{
  if(this.edicion.id)return;
  this.edicion.slug=(this.edicion.nombre_comun||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
   .toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
 }
 async seleccionarImagen(evento:Event):Promise<void>{
   const input=evento.target as HTMLInputElement;const archivo=input.files?.[0];if(!archivo)return;
   this.subiendoImagen=true;this.error='';
   try{this.edicion.imagen_url=await this.imagenes.subirImagenContenido(archivo,'flora','fichas');}
   catch(e){this.error='No fue posible subir la foto: '+String(e);}
   finally{this.subiendoImagen=false;input.value='';}
 }
 async guardar():Promise<void>{this.ocupado=true;this.error='';this.mensaje='';try{
   if(!this.edicion.slug||!this.edicion.nombre_comun||!this.edicion.nombre_cientifico)throw new Error('Nombre común, científico y slug son obligatorios.');
   await this.api.guardar(this.edicion);this.mensaje='Ficha guardada.';await this.cargar();this.edicion={};
  }catch(e){this.error=String(e);}finally{this.ocupado=false;}}
 async eliminar(f:FichaBotanica):Promise<void>{if(!confirm('¿Eliminar esta ficha?'))return;
  try{await this.api.borrar(f.id);await this.cargar();}catch(e){this.error=String(e);}}
 async mostrarQr(f:FichaBotanica):Promise<void>{
  if(!f.activa){this.error='Publica la ficha antes de crear su QR.';return;}
  this.edicion={...f};this.qr=await QRCode.toDataURL(`${location.origin}/flora/${encodeURIComponent(f.slug)}`,
    {width:340,margin:3,errorCorrectionLevel:'H'});
 }
 descargarQr():void{if(!this.qr)return;const a=document.createElement('a');a.href=this.qr;a.download=`QR-${this.edicion.slug}.png`;a.click();}
}
