import {CommonModule} from '@angular/common';import {Component,OnInit} from '@angular/core';import {RouterLink} from '@angular/router';
import {MediaOpinionesService,Opinion} from '../../core/services/media-opiniones.service';
import {SupabaseService} from '../../core/services/supabase.service';
import {PendientesAdminService} from '../../core/services/pendientes-admin.service';
@Component({selector:'app-admin-opiniones',standalone:true,imports:[CommonModule,RouterLink],templateUrl:'./admin-opiniones.component.html',styleUrl:'./admin-opiniones.component.css'})
export class AdminOpinionesComponent implements OnInit{
 opiniones:Opinion[]=[];nombresExperiencias:Record<string,string>={};error='';mensaje='';ocupado=false;cargando=true;filtro:'todas'|'pendiente'|'aprobada'|'rechazada'='todas';
 constructor(private api:MediaOpinionesService,private sb:SupabaseService,private pendientesService:PendientesAdminService){}
 async ngOnInit():Promise<void>{await this.cargar();}
 get pendientes():number{return this.opiniones.filter(o=>o.estado==='pendiente').length;}
 get aprobadas():number{return this.opiniones.filter(o=>o.estado==='aprobada').length;}
 get rechazadas():number{return this.opiniones.filter(o=>o.estado==='rechazada').length;}
 get filtradas():Opinion[]{return this.filtro==='todas'?this.opiniones:this.opiniones.filter(o=>o.estado===this.filtro);}
 async cargar():Promise<void>{
  this.cargando=true;this.error='';
  try{
    this.opiniones=await this.api.todasOpiniones();
    const ids=[...new Set(this.opiniones.map(o=>o.experiencia_id).filter(Boolean))];
    this.nombresExperiencias={};
    if(ids.length){
      // Consulta separada para no depender de una relación FK ni de cambios en RLS.
      const {data,error}=await this.sb.client.from('experiencias').select('id,titulo').in('id',ids);
      if(error){this.error='Las opiniones están disponibles, pero algunos nombres de experiencias no se pudieron consultar.';}
      else for(const e of data??[]) this.nombresExperiencias[String(e.id)]=String(e.titulo||'Experiencia sin título');
    }
    this.pendientesService.actualizar();
  }catch(e){this.error='No fue posible consultar las opiniones. Inténtalo nuevamente.';}
  finally{this.cargando=false;}
 }
 nombreExperiencia(o:Opinion):string{return this.nombresExperiencias[o.experiencia_id] ?? 'Experiencia no disponible';}
 async decidir(o:Opinion,estado:'aprobada'|'rechazada'):Promise<void>{this.error='';this.ocupado=true;try{
  await this.api.moderar(o.id,estado);this.mensaje=estado==='aprobada'?'Opinión aprobada correctamente.':'Opinión rechazada correctamente.';await this.cargar();
 }catch(e){this.error='No fue posible cambiar el estado de la opinión. Inténtalo nuevamente.';}finally{this.ocupado=false;}}
}
