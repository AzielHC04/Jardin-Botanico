import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SupabaseService } from '../../core/services/supabase.service';

interface Indicador { titulo:string; valor:number|null; descripcion:string; ruta:string; icono:string; }
interface ReservaReciente { id:string; folio:string|null; nombre:string; estado:string; created_at:string; }
@Component({selector:'app-admin-dashboard',standalone:true,imports:[CommonModule,RouterLink],
 templateUrl:'./admin-dashboard.component.html',styleUrl:'./admin-dashboard.component.css'})
export class AdminDashboardComponent implements OnInit {
 cargando=true;
 error='';
 readonly indicadores:Indicador[]=[
  {titulo:'Reservas',valor:null,descripcion:'Solicitudes registradas',ruta:'/admin/reservas',icono:'teya-icon--reservas'},
  {titulo:'Eventos',valor:null,descripcion:'Eventos en el sistema',ruta:'/admin/eventos',icono:'teya-icon--eventos'},
  {titulo:'Experiencias',valor:null,descripcion:'Experiencias disponibles',ruta:'/admin/experiencias',icono:'teya-icon--experiencias'},
  {titulo:'Opiniones',valor:null,descripcion:'Comentarios recibidos',ruta:'/admin/opiniones',icono:'teya-icon--opiniones'}
 ];
 recientes:ReservaReciente[]=[];
 readonly accesos=[
  {titulo:'Gestionar reservas',descripcion:'Revisar y confirmar solicitudes',ruta:'/admin/reservas',icono:'teya-icon--reservas'},
  {titulo:'Editar eventos',descripcion:'Actualizar fechas, cupos y contenido',ruta:'/admin/eventos',icono:'teya-icon--eventos'},
  {titulo:'Visitas escolares',descripcion:'Paquetes y condiciones generales',ruta:'/admin/contenido/paginas/visitas-escolares',icono:'teya-icon--visitas'},
  {titulo:'Editar el sitio',descripcion:'Banners, textos e información general',ruta:'/admin/contenido',icono:'teya-icon--contenido'}
 ];
 constructor(private readonly supabase:SupabaseService){}
 async ngOnInit():Promise<void>{
  const cliente=this.supabase.client;
  const resultados=await Promise.allSettled([
   cliente.from('reservas').select('id',{count:'exact',head:true}),
   cliente.from('eventos').select('id',{count:'exact',head:true}),
   cliente.from('experiencias').select('id',{count:'exact',head:true}),
   cliente.from('opiniones').select('id',{count:'exact',head:true}),
   cliente.from('reservas').select('id,folio,nombre,estado,created_at').order('created_at',{ascending:false}).limit(5)
  ]);
  for(let i=0;i<4;i++){
   const resultado=resultados[i];
   if(resultado.status==='fulfilled' && !resultado.value.error) this.indicadores[i].valor=resultado.value.count ?? 0;
  }
  const recientes=resultados[4];
  if(recientes.status==='fulfilled' && !recientes.value.error) this.recientes=(recientes.value.data ?? []) as ReservaReciente[];
  if(resultados.some(r=>r.status==='rejected'||r.value.error))this.error='Algunos indicadores no están disponibles con los permisos actuales.';
  this.cargando=false;
 }
}
