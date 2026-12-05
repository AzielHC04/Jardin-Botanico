import {CommonModule} from '@angular/common';
import {Component,OnInit} from '@angular/core';
import {ActivatedRoute,RouterLink} from '@angular/router';
import {IntegracionesService,EstadoPagoClip} from '../core/services/integraciones.service';

@Component({
  selector:'app-pago-resultado',standalone:true,imports:[CommonModule,RouterLink],
  template:`
  <main class="pago-resultado-teya">
    <div class="pago-resultado-cabecera"><span>JARDÍN BOTÁNICO DE TEYA · PAGOS SEGUROS</span><h1>Estado de tu pago</h1><p>Consultamos directamente con Clip antes de confirmar una entrada.</p></div>
    <section class="pago-resultado-cuerpo" aria-live="polite">
      <p *ngIf="folio" class="pago-folio">Folio <strong>{{folio}}</strong></p>
      <p *ngIf="consultando">Verificando el pago con Clip…</p>
      <div *ngIf="!consultando && error" class="pago-alerta" role="alert">{{error}}</div>
      <ng-container *ngIf="!consultando && !error">
        <h2 *ngIf="resultado?.confirmado">Pago verificado</h2>
        <h2 *ngIf="resultado && !resultado.confirmado">Pago pendiente de confirmación</h2>
        <p *ngIf="resultado?.confirmado">La transacción fue verificada y la reserva se actualizó. Consulta tu comprobante desde Mi cuenta.</p>
        <p *ngIf="resultado && !resultado.confirmado">El regreso a esta página no confirma por sí solo el pago. Si acabas de realizarlo, vuelve a consultar; si continúa pendiente, contacta al equipo de Teya con tu folio.</p>
      </ng-container>
      <div class="pago-acciones"><button type="button" *ngIf="folio" (click)="consultar()" [disabled]="consultando">{{consultando?'Consultando…':'Volver a verificar'}}</button><a routerLink="/mi-cuenta">Mis reservas</a><a routerLink="/eventos">Explorar eventos</a></div>
    </section>
  </main>
  `,
  styles:[`
    .pago-resultado-teya{max-width:860px;margin:clamp(24px,6vw,78px) auto 80px;padding:0 20px;color:#123c2e;font-family:'Nunito Sans',sans-serif}
    .pago-resultado-cabecera{background:linear-gradient(110deg,#0b2b22,#245b45);color:white;border-radius:25px 25px 0 0;padding:clamp(28px,5vw,56px)}
    .pago-resultado-cabecera span{color:#d5b583;letter-spacing:.13em;font-weight:800;font-size:.73rem}
    .pago-resultado-cabecera h1{font-family:'Playfair Display',serif;font-size:clamp(2rem,4vw,3rem);margin:12px 0}
    .pago-resultado-cabecera p{color:#e4eee6;margin:0;line-height:1.65}
    .pago-resultado-cuerpo{background:white;border:1px solid #dce6dd;border-top:none;border-radius:0 0 25px 25px;padding:clamp(24px,5vw,48px);box-shadow:0 20px 40px #123c2e0c}
    .pago-resultado-cuerpo h2{font-family:'Playfair Display',serif;font-size:1.8rem;margin:12px 0}
    .pago-folio{font-weight:600}.pago-alerta{padding:14px 16px;border-radius:12px;background:#fbece9;color:#7e332c}
    .pago-acciones{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px;align-items:center}
    .pago-acciones button,.pago-acciones a{background:#174c3a;color:white;text-decoration:none;border:0;border-radius:12px;padding:12px 18px;font:700 0.95rem 'Nunito Sans',sans-serif;cursor:pointer}
    .pago-acciones a:last-child{background:#f2f5ef;color:#174c3a}.pago-acciones button:disabled{opacity:.5;cursor:wait}
  `]
})
export class PagoResultadoComponent implements OnInit {
 folio='';consultando=false;error='';resultado:EstadoPagoClip|null=null;
 constructor(private route:ActivatedRoute,private integraciones:IntegracionesService){}
 ngOnInit():void{this.folio=this.route.snapshot.queryParamMap.get('folio')??'';if(this.folio)void this.consultar();else this.error='No se recibió un folio. Consulta el estado desde Mi cuenta.';}
 async consultar():Promise<void>{
  if(!this.folio)return;
  this.consultando=true;this.error='';this.resultado=null;
  try{this.resultado=await this.integraciones.consultarPagoClip(this.folio);}
  catch(e){this.error=e instanceof Error?e.message:'No se pudo verificar el pago. Puedes intentarlo nuevamente.';}
  finally{this.consultando=false;}
 }
}
