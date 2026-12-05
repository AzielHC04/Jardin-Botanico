import {
  Component,
  OnDestroy,
  OnInit
} from '@angular/core';

import {
  CommonModule
} from '@angular/common';

import {
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import { AuthService } from '../../core/services/auth.service';

import {
  SupabaseService
} from '../../core/services/supabase.service';


@Component({
  selector: 'app-navbar',

  standalone: true,

  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive
  ],

  templateUrl:
    './navbar.component.html',

  styleUrl:
    './navbar.component.css'
})
export class NavbarComponent
implements OnInit, OnDestroy {


  menuAbierto:
    boolean = false;


  sesionActiva:
    boolean = false;
  adminActivo = false;
  nombreSitio='Hacienda Teya';
  subtituloSitio='JARDÍN BOTÁNICO & EVENTOS';


  emailUsuario:
    string = '';


  private authSubscription:
    {
      unsubscribe: () => void;
    }
    | undefined;


  constructor(
    private supabaseService:
      SupabaseService,
    private authService:AuthService
  ) {}


  /* =========================================================
     INICIO
     ========================================================= */

  async ngOnInit():
    Promise<void> {

    await this.comprobarSesion();
    await this.comprobarRol();
    void this.cargarIdentidad();


    const resultado =
      this.supabaseService
        .client
        .auth
        .onAuthStateChange(
          (
            _evento,
            sesion
          ) => {

            this.sesionActiva =
              !!sesion;


            this.emailUsuario =
              sesion?.user?.email ?? '';
            void Promise.resolve().then(() => this.comprobarRol());

          }
        );


    this.authSubscription =
      resultado
        .data
        .subscription;

  }


  /* =========================================================
     LIMPIEZA
     ========================================================= */

  ngOnDestroy():
    void {

    this.authSubscription
      ?.unsubscribe();

  }


  /* =========================================================
     SESIÓN
     ========================================================= */

  private async comprobarSesion():
    Promise<void> {

    const {
      data,
      error
    } = await this.supabaseService
      .client
      .auth
      .getSession();


    if (error) {

      console.error(
        'No fue posible comprobar la sesión:',
        error
      );


      this.sesionActiva =
        false;


      this.emailUsuario =
        '';


      return;

    }


    this.sesionActiva =
      !!data.session;


    this.emailUsuario =
      data.session
        ?.user
        ?.email
      ?? '';

  }


  private async cargarIdentidad():Promise<void>{
    try{const config=await this.supabaseService.obtenerConfiguracionSitio();
      this.nombreSitio=config.nombre||this.nombreSitio;
      this.subtituloSitio=config.subtitulo||this.subtituloSitio;
    }catch {/* Se usa el nombre institucional del diseño. */}
  }

  private async comprobarRol():Promise<void>{
    try{this.adminActivo=await this.authService.puedeAccederAdmin();}
    catch {this.adminActivo=false;}
  }

  /* =========================================================
     MENÚ
     ========================================================= */

  alternarMenu():
    void {

    this.menuAbierto =
      !this.menuAbierto;

  }


  cerrarMenu():
    void {

    this.menuAbierto =
      false;

  }


  /* =========================================================
     INICIAL DEL USUARIO
     ========================================================= */

  get inicialUsuario():
    string {

    if (
      !this.emailUsuario
    ) {

      return 'U';

    }


    return this.emailUsuario
      .charAt(0)
      .toUpperCase();

  }

}