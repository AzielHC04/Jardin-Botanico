import {CommonModule} from '@angular/common';import {Component} from '@angular/core';import {FormsModule} from '@angular/forms';
import {IntegracionesService} from '../../core/services/integraciones.service';
import {environment} from '../../../environments/environment';
@Component({selector:'app-asistente-widget',standalone:true,imports:[CommonModule,FormsModule],templateUrl:'./asistente-widget.component.html',styleUrl:'./asistente-widget.component.css'})
export class AsistenteWidgetComponent{
 readonly habilitado=environment.asistenteHabilitado;
 abierto=false;pregunta='';respuesta='';error='';ocupado=false;
 constructor(private api:IntegracionesService){}
 async enviar():Promise<void>{if(this.ocupado||!this.pregunta.trim())return;this.ocupado=true;this.error='';this.respuesta='';
  try{this.respuesta=await this.api.preguntar(this.pregunta.trim());}
  catch(e){this.error=e instanceof Error?e.message:String(e);}
  finally{this.ocupado=false;}}
}
