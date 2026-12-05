import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SolicitudesEscolaresService, SolicitudEscolar, EstadoSolicitud } from '../../core/services/solicitudes-escolares.service';
import { PendientesAdminService } from '../../core/services/pendientes-admin.service';

@Component({selector:'app-admin-solicitudes-escolares',standalone:true,imports:[CommonModule,FormsModule],templateUrl:'./admin-solicitudes-escolares.component.html',styleUrl:'./admin-solicitudes-escolares.component.css'})
export class AdminSolicitudesEscolaresComponent implements OnInit {
  solicitudes:SolicitudEscolar[]=[];
  // Edición local independiente de los valores confirmados en Supabase.
  borradores:Record<string,{estado:EstadoSolicitud;nota_admin:string}>={};
  filtro:'todas'|EstadoSolicitud='pendiente';
  cargando=true;guardandoId:string|null=null;error='';mensaje='';
  readonly estados: {valor:EstadoSolicitud;titulo:string}[]=[
    {valor:'pendiente',titulo:'Pendiente'},
    {valor:'aprobada',titulo:'Aprobada'}, {valor:'rechazada',titulo:'Rechazada'}
  ];
  constructor(private readonly api:SolicitudesEscolaresService,private readonly pendientes: PendientesAdminService){}
  ngOnInit():void{void this.cargar();}
  get visibles():SolicitudEscolar[]{return this.filtro==='todas'?this.solicitudes:this.solicitudes.filter(s=>s.estado===this.filtro);}
  get pendientesTotal():number{return this.solicitudes.filter(s=>s.estado==='pendiente').length;}
  async cargar():Promise<void>{this.cargando=true;this.error='';try{this.solicitudes=await this.api.listar();this.borradores=Object.fromEntries(this.solicitudes.map(s=>[s.id,{estado:s.estado,nota_admin:s.nota_admin??''}]));void this.pendientes.actualizar();}catch(e){this.error=this.descripcionError(e);}finally{this.cargando=false;}}
  private descripcionError(e:unknown):string {
    const err=e as {code?:string;message?:string;status?:number};
    console.error('[Solicitudes escolares] Error al consultar Supabase:', e);
    if(err?.code==='42P01' || err?.code==='PGRST205') return 'No existe la tabla de solicitudes escolares. Ejecuta las migraciones v13 y v13.3 en Supabase.';
    if(err?.code==='42501' || err?.status===401 || err?.status===403) return 'Acceso denegado al consultar solicitudes. Revisa la sesión administrativa y las políticas RLS de Supabase.';
    return 'No fue posible cargar las solicitudes. Revisa la conexión, las migraciones y el detalle técnico en la consola del navegador.';
  }
  hayCambios(s:SolicitudEscolar):boolean {
    const borrador=this.borradores[s.id];
    return !!borrador && (borrador.estado!==s.estado || borrador.nota_admin.trim()!==(s.nota_admin??'').trim());
  }
  async guardar(s:SolicitudEscolar):Promise<void>{
    if(this.guardandoId || !this.hayCambios(s))return;
    const borrador=this.borradores[s.id];
    // Capturar una copia de lo que se envía, evitando mostrarlo como guardado antes de confirmar.
    const nuevoEstado=borrador.estado;
    const nuevaNota=borrador.nota_admin.trim();
    this.guardandoId=s.id;this.error='';this.mensaje='';
    try{
      await this.api.actualizarEstado(s.id,nuevoEstado,nuevaNota);
      s.estado=nuevoEstado;
      s.nota_admin=nuevaNota || null;
      this.mensaje='Solicitud actualizada. La institución no recibe confirmación automática.';
      void this.pendientes.actualizar();
    }catch(e){
      console.error('[Solicitudes escolares] Error al guardar cambios:',e);
      this.error='No fue posible guardar. Los cambios siguen sin aplicar; verifica tu conexión e inténtalo nuevamente.';
    }finally{this.guardandoId=null;}
  }
  async descargarDocumento(s:SolicitudEscolar):Promise<void>{
    if(!s.documento_path)return;
    this.error='';
    try {
      const {archivo,nombre}=await this.api.descargarDocumento(s.documento_path);
      // Los DOCX se descargan, no pueden previsualizarse de forma nativa en una pestaña.
      const url=URL.createObjectURL(archivo);
      const enlace=document.createElement('a');
      enlace.href=url;
      enlace.download=`${s.folio}-${nombre}`;
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      window.setTimeout(()=>URL.revokeObjectURL(url),30000);
    } catch(e) {
      console.error('[Solicitudes escolares] Error al descargar documento:',e);
      this.error='No se pudo descargar el formato privado. Comprueba tu acceso administrativo e inténtalo nuevamente.';
    }
  }
}
