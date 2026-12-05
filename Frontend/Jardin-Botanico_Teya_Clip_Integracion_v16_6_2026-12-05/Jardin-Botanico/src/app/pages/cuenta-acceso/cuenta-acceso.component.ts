import {CommonModule} from '@angular/common';
import {Component, ElementRef, ViewChild} from '@angular/core';
import {LegalComponent} from '../legal/legal.component';
import {FormsModule} from '@angular/forms';
import {Router,RouterLink} from '@angular/router';
import {ClientesService} from '../../core/services/clientes.service';
import {AuthService} from '../../core/services/auth.service';
import {ActivatedRoute} from '@angular/router';
@Component({selector:'app-cuenta-acceso',standalone:true,imports:[CommonModule,FormsModule,RouterLink,LegalComponent],templateUrl:'./cuenta-acceso.component.html',styleUrl:'../portal-cliente.css'})
export class CuentaAccesoComponent {
 modo:'entrar'|'registrar'|'recuperar'='entrar';nombre='';email='';password='';
 nuevaPassword='';error='';mensaje='';ocupado=false;aceptaTerminos=false;
 @ViewChild('dialogoLegal') dialogoLegal?: ElementRef<HTMLDialogElement>;
 documentoLegal: 'terminos'|'privacidad' = 'terminos';
 abrirDocumento(tipo:'terminos'|'privacidad'): void { this.documentoLegal=tipo; this.dialogoLegal?.nativeElement.showModal(); }
 cerrarDocumento(): void { this.dialogoLegal?.nativeElement.close(); }
 constructor(private clientes:ClientesService,private auth:AuthService,private router:Router, private route:ActivatedRoute){}
 private async dirigirSegunRol():Promise<void>{
   const esAdmin=await this.auth.puedeAccederAdmin();
   const retorno=this.route.snapshot.queryParamMap.get('returnUrl');
   // No usar destinos externos ni rutas administrativas con una cuenta visitante.
   // Sólo aceptamos rutas internas de reserva que cumplen el patrón esperado.
   // Nunca utilizamos URLs externas ni rutas administrativas como retorno visitante.
   const regresoReserva = retorno && /^\/reserva\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(retorno);
   const destino = esAdmin ? '/admin' : (regresoReserva ? retorno : '/mi-cuenta');
   await this.router.navigateByUrl(destino);
 }
 async enviar():Promise<void>{
   this.ocupado=true;this.error='';this.mensaje='';
   try{
     if(this.modo==='recuperar'){
       await this.clientes.recuperar(this.email.trim());
       this.mensaje='Si la cuenta existe, recibirás instrucciones en el correo.';
     }else if(this.modo==='registrar'){
       if(!this.aceptaTerminos)throw new Error('Debes aceptar los Términos y condiciones.');
       if(this.nombre.trim().length<2)throw new Error('Escribe tu nombre completo.');
       if(this.password.length<8)throw new Error('Usa una contraseña de al menos 8 caracteres.');
       const autenticado=await this.clientes.registrarse(this.nombre.trim(),this.email.trim(),this.password);
       if(autenticado)await this.dirigirSegunRol();
       else this.mensaje='Revisa tu correo para confirmar tu cuenta y después inicia sesión.';
     }else{
       await this.auth.iniciarSesion(this.email.trim(),this.password);
       await this.dirigirSegunRol();
     }
   }catch(e){this.error=e instanceof Error?e.message:'No se pudo completar la operación.';}
   finally{this.ocupado=false;}
 }
 async actualizarPassword():Promise<void>{
   this.ocupado=true;this.error='';this.mensaje='';
   try {if(this.nuevaPassword.length<8)throw new Error('Mínimo 8 caracteres.');
     await this.clientes.cambiarPassword(this.nuevaPassword);
     this.mensaje='Contraseña actualizada.';
   }catch(e){this.error=String(e);}finally{this.ocupado=false;}
 }
}
