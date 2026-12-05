import {
  Component,
  OnInit
} from '@angular/core';

import {
  CommonModule
} from '@angular/common';

import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';

import {
  SupabaseService
} from '../../core/services/supabase.service';

import {
  Evento
} from '../../core/models/evento.model';
import { ReservasAvanzadasService } from '../../core/services/reservas-avanzadas.service';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/services/auth.service';
import { ClientesService } from '../../core/services/clientes.service';


import { EventoGaleriaPublicaComponent } from '../../shared/evento-galeria-publica/evento-galeria-publica.component';
import { VideosExternosComponent } from '../../shared/videos-externos/videos-externos.component';

@Component({
  selector: 'app-reserva-detalle',

  standalone: true,

  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    VideosExternosComponent,
    EventoGaleriaPublicaComponent
  ],

  templateUrl:
    './reserva-detalle.component.html',

  styleUrl:
    './reserva-detalle.component.css'
})
export class ReservaDetalleComponent
implements OnInit {


  /* =========================================================
     EVENTO
     ========================================================= */

  evento:
    Evento | null = null;


  /* =========================================================
     ESTADOS DE LA PÁGINA
     ========================================================= */

  cargando:
    boolean = true;


  errorCarga:
    boolean = false;


  mostrarFormularioReserva:
    boolean = false;


  enviandoReserva:
    boolean = false;


  reservaEnviada:
    boolean = false;


  errorReserva:
    string = '';

  avisoValidacion = '';
  datosAutocompletados = false;


  /* =========================================================
     FORMULARIO
     ========================================================= */

  formularioReserva:
    FormGroup;

  folioReserva = '';
  tokenConsulta = '';
  pagoPendiente = false;
  readonly clipDisponible = environment.clipHabilitado;
  cupoDisponible: number|null = null;


  constructor(

    private route:
      ActivatedRoute,

    private router:
      Router,

    private supabaseService:
      SupabaseService,

    private formBuilder:
      FormBuilder,

    private reservasAvanzadas: ReservasAvanzadasService,

    private auth: AuthService,
    private clientes: ClientesService

  ) {


    this.formularioReserva =
      this.formBuilder.group({

        nombre: [
          '',
          [
            Validators.required,
            Validators.minLength(2),
            Validators.maxLength(120)
          ]
        ],

        email: [
          '',
          [
            Validators.required,
            Validators.email,
            Validators.maxLength(200)
          ]
        ],

        telefono: [
          '',
          [
            Validators.required,
            Validators.minLength(7),
            Validators.maxLength(25),
            Validators.pattern(
              /^[0-9+\s()\-]+$/
            )
          ]
        ],

        cantidadPersonas: [
          1,
          [
            Validators.required,
            Validators.min(1)
          ]
        ],

        mensaje: [
          '',
          [
            Validators.maxLength(500)
          ]
        ]

      });

  }


  /* =========================================================
     CICLO DE VIDA
     ========================================================= */

  async ngOnInit():
    Promise<void> {

    const id =
      this.route
        .snapshot
        .paramMap
        .get('id');


    if (!id) {

      await this.router.navigate([
        '/eventos'
      ]);

      return;

    }


    await this.cargarEvento(
      id
    );
    await this.precargarDatosUsuario();

  }


  /** Completa sólo los campos sin datos, manteniéndolos editables. */
  private async precargarDatosUsuario(): Promise<void> {
    const usuario = await this.auth.obtenerUsuarioActual();
    if (!usuario) return;
    let perfil: { nombre: string; telefono: string | null } | null = null;
    try { perfil = await this.clientes.miPerfil(); }
    catch (error) { console.warn('No se pudo consultar el perfil para autocompletar:', error); }
    const valores: Record<string, string> = {
      nombre: perfil?.nombre || String(usuario.user_metadata?.['nombre'] || ''),
      email: usuario.email || '',
      telefono: perfil?.telefono || ''
    };
    for (const [campo, valor] of Object.entries(valores)) {
      const control = this.formularioReserva.get(campo);
      if (control && !control.dirty && !String(control.value || '').trim() && valor.trim()) {
        control.patchValue(valor.trim());
        this.datosAutocompletados = true;
      }
    }
  }

  /** Mensajes concretos, también visibles junto al botón de registro. */
  get erroresFormulario(): string[] {
    const errores: string[] = [];
    const campos = [
      ['nombre', 'Nombre completo'], ['email', 'Correo electrónico'],
      ['telefono', 'Teléfono'], ['cantidadPersonas', 'Número de personas']
    ] as const;
    for (const [campo, etiqueta] of campos) {
      const control = this.formularioReserva.get(campo);
      if (!control?.invalid) continue;
      errores.push(control.hasError('required') ? `${etiqueta}: dato obligatorio.` :
        campo === 'cantidadPersonas' ? 'Número de personas: verifica la disponibilidad y la cantidad.' :
        `${etiqueta}: revisa el formato ingresado.`);
    }
    if (this.formularioReserva.get('mensaje')?.invalid) errores.push('Mensaje: máximo 500 caracteres.');
    return errores;
  }

  /* =========================================================
     CARGAR EVENTO
     ========================================================= */

  private async cargarEvento(
    id: string
  ): Promise<void> {

    this.cargando =
      true;

    this.errorCarga =
      false;


    try {

      this.evento =
        await this.supabaseService
          .obtenerEventoPorId(
            id
          );


      if (!this.evento) {

        this.errorCarga =
          true;

        return;

      }


      /*
       * Si existe un cupo máximo,
       * también lo aplicamos al formulario.
       */

      try {
        this.cupoDisponible = await this.reservasAvanzadas.cupo(this.evento.id);
      } catch(error) {
        console.warn('Disponibilidad pendiente de migración:', error);
        this.cupoDisponible = null;
      }

      if (
        this.evento.cupo_total
      ) {

        const controlCantidad =
          this.formularioReserva
            .get(
              'cantidadPersonas'
            );


        controlCantidad?.setValidators([
          Validators.required,
          Validators.min(1),
          Validators.max(
            this.evento.cupo_total
          )
        ]);


        controlCantidad
          ?.updateValueAndValidity();

      }

    }
    catch (error) {

      console.error(
        'No fue posible cargar el evento:',
        error
      );


      this.evento =
        null;

      this.errorCarga =
        true;

    }
    finally {

      this.cargando =
        false;

    }

  }


  /* =========================================================
     FECHA
     ========================================================= */

  get fechaEvento():
    string {

    if (!this.evento) {

      return '';

    }


    return new Intl.DateTimeFormat(
      'es-MX',
      {

        weekday:
          'long',

        day:
          'numeric',

        month:
          'long',

        year:
          'numeric',

        timeZone:
          'America/Merida'

      }
    )
      .format(
        new Date(
          this.evento.fecha_inicio
        )
      );

  }


  /* =========================================================
     HORARIO
     ========================================================= */

  get horarioEvento():
    string {

    if (!this.evento) {

      return '';

    }


    const formatter =
      new Intl.DateTimeFormat(
        'es-MX',
        {

          hour:
            '2-digit',

          minute:
            '2-digit',

          hour12:
            true,

          timeZone:
            'America/Merida'

        }
      );


    const inicio =
      formatter.format(
        new Date(
          this.evento.fecha_inicio
        )
      );


    if (
      !this.evento.fecha_fin
    ) {

      return inicio;

    }


    const fin =
      formatter.format(
        new Date(
          this.evento.fecha_fin
        )
      );


    return `${inicio} - ${fin}`;

  }


  /* =========================================================
     PRECIO
     ========================================================= */

  get precioEvento():
    string {

    if (!this.evento) {

      return '';

    }


    if (
      this.evento.precio_texto
    ) {

      return this.evento.precio_texto;

    }


    if (
      this.evento.precio ===
      null
    ) {

      return 'Consultar';

    }


    return new Intl.NumberFormat(
      'es-MX',
      {

        style:
          'currency',

        currency:
          this.evento.moneda,

        minimumFractionDigits:
          0,

        maximumFractionDigits:
          2

      }
    )
      .format(
        this.evento.precio
      );

  }


  /* =========================================================
     ETIQUETA
     ========================================================= */

  get etiquetaEvento():
    string {

    if (!this.evento) {

      return '';

    }


    if (
      this.evento.etiqueta
    ) {

      return this.evento.etiqueta;

    }


    return this.evento.tipo ===
      'especial'
        ? 'Evento especial'
        : 'Experiencia Teya';

  }


  /* =========================================================
     DISPONIBILIDAD
     ========================================================= */

  get eventoDisponibleParaReserva():
    boolean {

    if (!this.evento) {

      return false;

    }


    const fechaLimite =
      this.evento.fecha_fin
        ?? this.evento.fecha_inicio;


    return (
      new Date(
        fechaLimite
      )
      >
      new Date()
    );

  }


  /* =========================================================
     MOSTRAR FORMULARIO + SCROLL AUTOMÁTICO
     ========================================================= */

  async continuarReserva():
    Promise<void> {
    const usuario = await this.auth.obtenerUsuarioActual();
    if (!usuario) {
      await this.router.navigate(['/cuenta'], {
        queryParams: { returnUrl: this.router.url.split('?')[0] }
      });
      return;
    }
    if (this.evento?.requiere_pago && !this.clipDisponible) {
      this.errorReserva = 'Las compras en línea aún no están disponibles. Consulta al equipo del jardín.';
      return;
    }

    await this.precargarDatosUsuario();
    this.avisoValidacion = '';
    this.mostrarFormularioReserva =
      true;


    this.reservaEnviada =
      false;


    this.errorReserva =
      '';


    /*
     * Esperamos a que Angular renderice
     * el formulario en el DOM.
     *
     * Después desplazamos la página
     * automáticamente hasta la sección.
     */

    setTimeout(
      () => {

        const formulario =
          document.getElementById(
            'form-reserva'
          );


        if (!formulario) {

          return;

        }


        formulario.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });


        /*
         * Después del desplazamiento,
         * colocamos el cursor en
         * Nombre completo.
         */

        setTimeout(
          () => {

            const campoNombre =
              document.getElementById(
                'nombre'
              ) as HTMLInputElement | null;


            campoNombre?.focus();

          },
          600
        );

      },
      50
    );

  }


  /* =========================================================
     ENVIAR RESERVA
     ========================================================= */

  async enviarReserva():
    Promise<void> {

    if (
      !this.evento
      ||
      !this.eventoDisponibleParaReserva
      || (this.evento.requiere_pago && !this.clipDisponible)
    ) {

      return;

    }


    if (
      this.formularioReserva.invalid
    ) {

      this.formularioReserva
        .markAllAsTouched();
      this.avisoValidacion = 'Revisa los siguientes campos antes de continuar:';
      setTimeout(() => document.getElementById('errores-reserva')?.focus(), 0);
      return;

    }


    const usuario = await this.auth.obtenerUsuarioActual();
    if (!usuario) {
      await this.router.navigate(['/cuenta'], {
        queryParams: { returnUrl: this.router.url.split('?')[0] }
      });
      return;
    }

    this.avisoValidacion = '';
    this.enviandoReserva =
      true;


    this.errorReserva =
      '';


    try {

      const valores =
        this.formularioReserva
          .getRawValue();


      const confirmacion = await this.reservasAvanzadas
        .crear({

          evento_id:
            this.evento.id,

          nombre:
            valores.nombre.trim(),

          email:
            valores.email
              .trim()
              .toLowerCase(),

          telefono:
            valores.telefono.trim(),

          cantidad_personas:
            Number(
              valores.cantidadPersonas
            ),

          mensaje:
            valores.mensaje?.trim()
              ? valores.mensaje.trim()
              : null

        });

      this.folioReserva = confirmacion.folio;
      this.tokenConsulta = confirmacion.token_consulta;
      this.pagoPendiente = confirmacion.estado_pago === 'pendiente';
      try { this.cupoDisponible = await this.reservasAvanzadas.cupo(this.evento!.id); }
      catch { /* La reserva ya quedó registrada. */ }

      this.reservaEnviada =
        true;


      this.formularioReserva
        .reset({

          nombre: '',

          email: '',

          telefono: '',

          cantidadPersonas: 1,

          mensaje: ''

        });


      /*
       * Después de registrar correctamente
       * la solicitud, regresamos suavemente
       * al inicio del formulario para que
       * el usuario vea el mensaje de éxito.
       */

      setTimeout(
        () => {

          document
            .getElementById(
              'form-reserva'
            )
            ?.scrollIntoView({
              behavior: 'smooth',
              block: 'start'
            });

        },
        50
      );

    }
    catch (error) {

      console.error(
        'No fue posible registrar la reserva:',
        error
      );


      this.errorReserva =
        error instanceof Error && error.message.includes('iniciar sesión')
          ? error.message
          : 'No fue posible registrar tu solicitud. Comprueba los datos e inténtalo nuevamente.';

    }
    finally {

      this.enviandoReserva =
        false;

    }

  }


  /* =========================================================
     VALIDACIÓN
     ========================================================= */

  campoInvalido(
    nombreCampo:
      string
  ): boolean {

    const campo =
      this.formularioReserva
        .get(
          nombreCampo
        );


    return !!(
      campo
      &&
      campo.invalid
      &&
      (
        campo.dirty
        ||
        campo.touched
      )
    );

  }

}