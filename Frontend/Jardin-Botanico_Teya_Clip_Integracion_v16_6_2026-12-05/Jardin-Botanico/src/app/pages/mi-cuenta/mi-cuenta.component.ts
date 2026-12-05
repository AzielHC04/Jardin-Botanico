import {CommonModule} from '@angular/common';
import {Component,OnInit} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {Router,RouterLink} from '@angular/router';
import {ClientesService} from '../../core/services/clientes.service';
import {ReservasAvanzadasService} from '../../core/services/reservas-avanzadas.service';
@Component({selector:'app-mi-cuenta',standalone:true,imports:[CommonModule,FormsModule,RouterLink],templateUrl:'./mi-cuenta.component.html',styleUrls:['../portal-cliente.css','./mi-cuenta.component.css']})
export class MiCuentaComponent implements OnInit{
 nombre='';telefono='';correo='';error='';mensaje='';ocupado=false;cargando=true;
 reservas:Array<{folio:string;token_consulta:string;estado:string;estado_pago:string;created_at:string}>=[];
 constructor(private clientes:ClientesService,private rs:ReservasAvanzadasService,private router:Router){}
 async ngOnInit():Promise<void>{try{
  const [perfil,reservas]=await Promise.all([this.clientes.miPerfil(),this.rs.propias()]);
  this.nombre=perfil?.nombre??'';this.telefono=perfil?.telefono??'';this.reservas=reservas;
  this.correo=await this.clientes.correoActual();
 }catch(e){this.error='No se pudo cargar la información de tu cuenta. Inténtalo nuevamente.';console.error(e);}finally{this.cargando=false;}}
 async guardar():Promise<void>{this.ocupado=true;this.error='';this.mensaje='';try{
  await this.clientes.guardarPerfil(this.nombre.trim(),this.telefono.trim());this.mensaje='Perfil actualizado.';
 }catch(e){this.error=String(e);}finally{this.ocupado=false;}}
 async salir():Promise<void>{await this.clientes.salir();await this.router.navigate(['/home']);}
}
