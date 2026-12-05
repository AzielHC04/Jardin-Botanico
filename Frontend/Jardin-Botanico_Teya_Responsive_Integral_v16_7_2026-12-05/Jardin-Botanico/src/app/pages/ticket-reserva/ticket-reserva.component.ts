import {CommonModule} from '@angular/common';
import {Component,OnInit} from '@angular/core';
import {ActivatedRoute,RouterLink} from '@angular/router';
import {ReservasAvanzadasService,TicketReserva} from '../../core/services/reservas-avanzadas.service';
import QRCode from 'qrcode';
import {environment} from '../../../environments/environment';
import {IntegracionesService} from '../../core/services/integraciones.service';
@Component({selector:'app-ticket-reserva',standalone:true,imports:[CommonModule,RouterLink],templateUrl:'./ticket-reserva.component.html',styleUrls:['../portal-cliente.css','./ticket-reserva.component.css']})
export class TicketReservaComponent implements OnInit{
 ticket:TicketReserva|null=null;qrImage='';error='';cargando=true;pagando=false;verificandoPago=false;copiadoToken=false;
 readonly clipDisponible=environment.clipHabilitado;
 get fechaLegible():string {
  if(!this.ticket?.fecha)return '';
  return new Intl.DateTimeFormat('es-MX',{dateStyle:'full',timeZone:'America/Merida'}).format(new Date(this.ticket.fecha));
 }
 get totalLegible():string{return this.ticket ? new Intl.NumberFormat('es-MX',{style:'currency',currency:this.ticket.moneda||'MXN'}).format(Number(this.ticket.monto_total)||0) : ''; }
 get pagoEnPlazo():boolean {return !!this.ticket?.expira_en && new Date(this.ticket.expira_en).getTime()>Date.now();}
 constructor(private route:ActivatedRoute,private rs:ReservasAvanzadasService,private integraciones:IntegracionesService){}
 async ngOnInit():Promise<void>{
  try {const token=this.route.snapshot.paramMap.get('token')??'';
   this.ticket=await this.rs.ticket(token);if(!this.ticket)throw new Error('No se encontró el comprobante.');
   if(this.ticket.token_qr && this.ticket.estado==='confirmada' && this.ticket.estado_acceso==='disponible'){
    this.qrImage=await QRCode.toDataURL(this.ticket.token_qr,{width:300,margin:2,errorCorrectionLevel:'M'});
   }
  }catch(e){this.error=e instanceof Error?e.message:String(e);}finally{this.cargando=false;}
 }
 async iniciarPago():Promise<void>{
   const token=this.route.snapshot.paramMap.get('token');if(!token||!this.clipDisponible)return;
   this.pagando=true;this.error='';
   try{const url=await this.integraciones.checkoutClip(token);window.location.assign(url);}
   catch(e){this.error=String(e);}finally{this.pagando=false;}
 }
 async verificarPago():Promise<void>{
   if(!this.ticket || this.verificandoPago || !this.clipDisponible)return;
   this.verificandoPago=true;this.error='';
   try{
     const resultado=await this.integraciones.consultarPagoClip(this.ticket.folio);
     const token=this.route.snapshot.paramMap.get('token') || '';
     if(resultado.confirmado && token){
       this.ticket=await this.rs.ticket(token);
       this.qrImage='';
       if(this.ticket?.token_qr && this.ticket.estado==='confirmada' && this.ticket.estado_acceso==='disponible')this.qrImage=await QRCode.toDataURL(this.ticket.token_qr,{width:300,margin:2,errorCorrectionLevel:'M'});
     } else this.error='Clip todavía no confirma el pago. Si acabas de pagar, vuelve a consultar en unos momentos.';
   }catch(e){this.error=e instanceof Error?e.message:'No se pudo consultar el estado de Clip.';}
   finally{this.verificandoPago=false;}
 }
 async copiarToken():Promise<void>{
   if(!this.qrImage||!this.ticket?.token_qr)return;
   try{await navigator.clipboard.writeText(this.ticket.token_qr);this.copiadoToken=true;}
   catch{this.error='No se pudo copiar el código. Selecciónalo manualmente.';}
 }
 async copiarEnlace():Promise<void>{try{await navigator.clipboard.writeText(location.href);}catch{this.error='Copia el enlace desde la barra de direcciones.';}}
 imprimir():void{window.print();}
}
