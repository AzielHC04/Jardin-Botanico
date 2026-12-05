import {CommonModule} from '@angular/common';
import {Component,OnInit} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {RouterLink} from '@angular/router';
import {ClientesService} from '../../core/services/clientes.service';
import {AuthService} from '../../core/services/auth.service';

@Component({selector:'app-seguridad-cuenta',standalone:true,imports:[CommonModule,FormsModule,RouterLink],templateUrl:'./seguridad-cuenta.component.html',styleUrl:'./seguridad-cuenta.component.css'})
export class SeguridadCuentaComponent implements OnInit {
 actual='';nueva='';confirmacion='';error='';mensaje='';ocupado=false;esAdmin=false;
 verActual=false;verNueva=false;
 constructor(private readonly clientes:ClientesService,private readonly auth:AuthService){}
 async ngOnInit():Promise<void>{this.esAdmin=await this.auth.puedeAccederAdmin();}
 get valido():boolean{return !!this.actual && this.nueva.length>=8 && this.nueva===this.confirmacion && this.actual!==this.nueva;}
 async guardar():Promise<void>{
  this.error='';this.mensaje='';
  if(!this.actual){this.error='Introduce tu contraseña actual.';return;}
  if(this.nueva.length<8){this.error='La nueva contraseña debe tener al menos 8 caracteres.';return;}
  if(this.nueva!==this.confirmacion){this.error='La confirmación no coincide con la nueva contraseña.';return;}
  if(this.nueva===this.actual){this.error='Elige una contraseña distinta de la actual.';return;}
  this.ocupado=true;
  try{await this.clientes.cambiarPasswordConVerificacion(this.actual,this.nueva);
   this.actual='';this.nueva='';this.confirmacion='';this.mensaje='Contraseña actualizada correctamente. Utilízala la próxima vez que inicies sesión.';
  }catch(e){this.error=e instanceof Error?e.message:'No se pudo actualizar la contraseña.';}
  finally{this.ocupado=false;}
 }
}
