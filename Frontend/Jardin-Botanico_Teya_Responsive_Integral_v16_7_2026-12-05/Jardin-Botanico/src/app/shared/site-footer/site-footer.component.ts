import {CommonModule} from '@angular/common';
import {Component,OnInit} from '@angular/core';
import {RouterLink} from '@angular/router';
import {SupabaseService} from '../../core/services/supabase.service';
import {ConfiguracionSitio} from '../../core/models/configuracion-sitio.model';
@Component({selector:'app-site-footer',standalone:true,imports:[CommonModule,RouterLink],templateUrl:'./site-footer.component.html',styleUrl:'./site-footer.component.css'})
export class SiteFooterComponent implements OnInit{
 cfg:ConfiguracionSitio|null=null;ano=new Date().getFullYear();
 constructor(private sb:SupabaseService){}
 async ngOnInit():Promise<void>{try{this.cfg=await this.sb.obtenerConfiguracionSitio();}catch(e){console.warn('Footer: configuración no disponible',e);}}
 get mapa():string|null{
  const u=this.cfg?.google_maps_url;
  if(!u)return null;
  try{const url=new URL(u);return url.protocol==='https:'?u:null;}catch{return null;}
 }
}
