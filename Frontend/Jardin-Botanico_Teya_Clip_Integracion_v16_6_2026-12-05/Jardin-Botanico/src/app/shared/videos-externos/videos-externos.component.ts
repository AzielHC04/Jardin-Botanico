import {CommonModule} from '@angular/common';import {Component,Input,OnChanges} from '@angular/core';
import {MediaOpinionesService,VideoExterno} from '../../core/services/media-opiniones.service';
@Component({selector:'app-videos-externos',standalone:true,imports:[CommonModule],templateUrl:'./videos-externos.component.html',styleUrl:'./videos-externos.component.css'})
export class VideosExternosComponent implements OnChanges{
 @Input() entidad:'evento'|'experiencia'='evento';@Input() entidadId:string|undefined|null=null;
 videos:VideoExterno[]=[];
 constructor(private api:MediaOpinionesService){}
 async ngOnChanges():Promise<void>{if(!this.entidadId){this.videos=[];return;}
  try{this.videos=await this.api.videos(this.entidad,this.entidadId);}catch(e){console.warn('Videos no disponibles:',e);this.videos=[];}}
}
