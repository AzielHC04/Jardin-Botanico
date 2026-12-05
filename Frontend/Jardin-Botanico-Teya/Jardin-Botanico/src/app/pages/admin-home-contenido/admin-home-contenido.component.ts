import {
  CommonModule
} from '@angular/common';

import {
  Component,
  OnInit
} from '@angular/core';

import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  RouterLink
} from '@angular/router';

import {
  ContenidoPagina,
  ContenidoPaginaPayload,
} from '../../core/models/contenido-pagina.model';

import {
  AdminContenidoPaginasService
} from '../../core/services/admin-contenido-paginas.service';

import {
  RUTAS_PUBLICAS,
  RutaPublicaOpcion
} from '../../core/config/rutas-publicas';


@Component({
  selector:
    'app-admin-home-contenido',

  standalone:
    true,

  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule
  ],

  templateUrl:
    './admin-home-contenido.component.html',

  styleUrl:
    './admin-home-contenido.component.css'
})
export class AdminHomeContenidoComponent
implements OnInit {

  readonly rutasPublicas:
    RutaPublicaOpcion[] =
      RUTAS_PUBLICAS;


  private readonly imagenMaxBytes:
    number =
      5 * 1024 * 1024;


  private readonly imagenAncho:
    number = 1200;


  private readonly imagenAlto:
    number = 800;


  formulario:
    FormGroup;


  cargando:
    boolean = true;


  guardando:
    boolean = false;


  subiendoImagen:
    boolean = false;


  mensajeError:
    string = '';


  mensajeExito:
    string = '';


  constructor(

    private formBuilder:
      FormBuilder,

    private contenidoService:
      AdminContenidoPaginasService

  ) {

    this.formulario =
      this.formBuilder.group({

        hero: this.formBuilder.group({
          etiqueta: [
            'Santuario Natural & Cultural',
            [
              Validators.required,
              Validators.maxLength(100)
            ]
          ],
          texto_boton_secundario: [
            'Ver eventos',
            [
              Validators.required,
              Validators.maxLength(80)
            ]
          ],
          ruta_boton_secundario: [
            '/eventos',
            [
              Validators.required
            ]
          ]
        }),

        introduccion: this.formBuilder.group({
          etiqueta: [
            'NATURALEZA & CONSERVACIÓN',
            [
              Validators.required,
              Validators.maxLength(100)
            ]
          ],
          titulo: [
            'Descubre el Jardín Botánico de Teya',
            [
              Validators.required,
              Validators.maxLength(180)
            ]
          ],
          texto: [
            'Un espacio dedicado a la apreciación de la naturaleza, el conocimiento botánico y la conservación de especies, integrado al entorno histórico de Hacienda Teya.',
            [
              Validators.required,
              Validators.maxLength(700)
            ]
          ],
          texto_secundario: [
            'Recorre sus espacios, conoce sus colecciones y descubre la diversidad vegetal que forma parte de este santuario.',
            [
              Validators.maxLength(700)
            ]
          ],
          imagen_url: [
            'assets/J.jpg',
            [
              Validators.required
            ]
          ],
          texto_boton: [
            'Conocer más sobre el jardín',
            [
              Validators.required,
              Validators.maxLength(100)
            ]
          ],
          ruta_boton: [
            '/jardin',
            [
              Validators.required
            ]
          ]
        }),

        experiencias: this.formBuilder.group({
          etiqueta: [
            'VIVE TEYA',
            [
              Validators.required,
              Validators.maxLength(100)
            ]
          ],
          titulo: [
            'Experiencias',
            [
              Validators.required,
              Validators.maxLength(180)
            ]
          ],
          texto: [
            'Descubre distintas formas de conectar con la naturaleza, la cultura y la tradición de Teya.',
            [
              Validators.required,
              Validators.maxLength(700)
            ]
          ],
          texto_boton: [
            'Ver todas las experiencias',
            [
              Validators.required,
              Validators.maxLength(100)
            ]
          ],
          ruta_boton: [
            '/experiencias',
            [
              Validators.required
            ]
          ]
        }),

        eventos: this.formBuilder.group({
          etiqueta: [
            'AGENDA TEYA',
            [
              Validators.required,
              Validators.maxLength(100)
            ]
          ],
          titulo: [
            'Próximos eventos',
            [
              Validators.required,
              Validators.maxLength(180)
            ]
          ],
          texto_boton: [
            'Ver agenda completa',
            [
              Validators.required,
              Validators.maxLength(100)
            ]
          ],
          ruta_boton: [
            '/eventos',
            [
              Validators.required
            ]
          ],
          etiqueta_tarjeta: [
            'Próximo evento',
            [
              Validators.required,
              Validators.maxLength(100)
            ]
          ],
          texto_sin_eventos: [
            'No hay próximos eventos destacados en este momento.',
            [
              Validators.required,
              Validators.maxLength(250)
            ]
          ]
        }),

        visitanos: this.formBuilder.group({
          etiqueta: [
            'VISÍTANOS',
            [
              Validators.required,
              Validators.maxLength(100)
            ]
          ],
          titulo: [
            'Conoce Teya',
            [
              Validators.required,
              Validators.maxLength(180)
            ]
          ],
          texto_boton: [
            'Cómo llegar',
            [
              Validators.required,
              Validators.maxLength(100)
            ]
          ],
          texto_boton_secundario: [
            'Contacto',
            [
              Validators.required,
              Validators.maxLength(100)
            ]
          ],
          ruta_boton_secundario: [
            '/contacto',
            [
              Validators.required
            ]
          ]
        })

      });

  }


  async ngOnInit():
    Promise<void> {

    await this.cargarContenido();

  }


  private async cargarContenido():
    Promise<void> {

    this.cargando =
      true;


    this.mensajeError =
      '';


    try {

      const base = await this.contenidoService.obtenerPagina('home','es');
      this.aplicarBloques(base);

    }
    catch (error) {

      console.error(
        'No fue posible cargar el contenido del Home:',
        error
      );


      this.mensajeError =
        'No fue posible cargar el contenido del Home.';

    }
    finally {

      this.cargando =
        false;

    }

  }


  private aplicarBloques(
    bloques: ContenidoPagina[]
  ): void {

    for (
      const bloque
      of bloques
    ) {

      if (
        bloque.seccion === 'hero'
      ) {

        this.formulario
          .get('hero')
          ?.patchValue({
            etiqueta:
              bloque.etiqueta
              ?? '',
            texto_boton_secundario:
              bloque.texto_boton_secundario
              ?? '',
            ruta_boton_secundario:
              bloque.ruta_boton_secundario
              ?? ''
          });

      }


      if (
        bloque.seccion === 'introduccion'
      ) {

        this.formulario
          .get('introduccion')
          ?.patchValue({
            etiqueta:
              bloque.etiqueta
              ?? '',
            titulo:
              bloque.titulo
              ?? '',
            texto:
              bloque.texto
              ?? '',
            texto_secundario:
              bloque.texto_secundario
              ?? '',
            imagen_url:
              bloque.imagen_url
              ?? '',
            texto_boton:
              bloque.texto_boton
              ?? '',
            ruta_boton:
              bloque.ruta_boton
              ?? ''
          });

      }


      if (
        bloque.seccion === 'experiencias'
      ) {

        this.formulario
          .get('experiencias')
          ?.patchValue({
            etiqueta:
              bloque.etiqueta
              ?? '',
            titulo:
              bloque.titulo
              ?? '',
            texto:
              bloque.texto
              ?? '',
            texto_boton:
              bloque.texto_boton
              ?? '',
            ruta_boton:
              bloque.ruta_boton
              ?? ''
          });

      }


      if (
        bloque.seccion === 'eventos'
      ) {

        this.formulario
          .get('eventos')
          ?.patchValue({
            etiqueta:
              bloque.etiqueta
              ?? '',
            titulo:
              bloque.titulo
              ?? '',
            texto_boton:
              bloque.texto_boton
              ?? '',
            ruta_boton:
              bloque.ruta_boton
              ?? '',
            etiqueta_tarjeta:
              this.metadataTexto(
                bloque,
                'etiqueta_tarjeta',
                'Próximo evento'
              ),
            texto_sin_eventos:
              this.metadataTexto(
                bloque,
                'texto_sin_eventos',
                'No hay próximos eventos destacados en este momento.'
              )
          });

      }


      if (
        bloque.seccion === 'visitanos'
      ) {

        this.formulario
          .get('visitanos')
          ?.patchValue({
            etiqueta:
              bloque.etiqueta
              ?? '',
            titulo:
              bloque.titulo
              ?? '',
            texto_boton:
              bloque.texto_boton
              ?? '',
            texto_boton_secundario:
              bloque.texto_boton_secundario
              ?? '',
            ruta_boton_secundario:
              bloque.ruta_boton_secundario
              ?? ''
          });

      }

    }

  }


  async guardar():
    Promise<void> {

    this.mensajeError =
      '';


    this.mensajeExito =
      '';


    if (
      this.formulario.invalid
    ) {

      this.formulario
        .markAllAsTouched();


      this.mensajeError =
        'Revisa los campos obligatorios antes de guardar.';


      return;

    }


    const valores =
      this.formulario
        .getRawValue();


    const bloques:
      ContenidoPaginaPayload[] = [

      {
        pagina:
          'home',
        seccion:
          'hero',
        clave:
          'principal',
        idioma:
          'es',
        etiqueta:
          this.textoOpcional(
            valores.hero.etiqueta
          ),
        titulo:
          null,
        subtitulo:
          null,
        texto:
          null,
        texto_secundario:
          null,
        imagen_url:
          null,
        texto_boton:
          null,
        ruta_boton:
          null,
        texto_boton_secundario:
          this.textoOpcional(
            valores.hero.texto_boton_secundario
          ),
        ruta_boton_secundario:
          this.textoOpcional(
            valores.hero.ruta_boton_secundario
          ),
        orden:
          10,
        activo:
          true,
        metadata:
          {}
      },

      {
        pagina:
          'home',
        seccion:
          'introduccion',
        clave:
          'principal',
        idioma:
          'es',
        etiqueta:
          this.textoOpcional(
            valores.introduccion.etiqueta
          ),
        titulo:
          this.textoOpcional(
            valores.introduccion.titulo
          ),
        subtitulo:
          null,
        texto:
          this.textoOpcional(
            valores.introduccion.texto
          ),
        texto_secundario:
          this.textoOpcional(
            valores.introduccion.texto_secundario
          ),
        imagen_url:
          this.textoOpcional(
            valores.introduccion.imagen_url
          ),
        texto_boton:
          this.textoOpcional(
            valores.introduccion.texto_boton
          ),
        ruta_boton:
          this.textoOpcional(
            valores.introduccion.ruta_boton
          ),
        texto_boton_secundario:
          null,
        ruta_boton_secundario:
          null,
        orden:
          20,
        activo:
          true,
        metadata:
          {}
      },

      {
        pagina:
          'home',
        seccion:
          'experiencias',
        clave:
          'encabezado',
        idioma:
          'es',
        etiqueta:
          this.textoOpcional(
            valores.experiencias.etiqueta
          ),
        titulo:
          this.textoOpcional(
            valores.experiencias.titulo
          ),
        subtitulo:
          null,
        texto:
          this.textoOpcional(
            valores.experiencias.texto
          ),
        texto_secundario:
          null,
        imagen_url:
          null,
        texto_boton:
          this.textoOpcional(
            valores.experiencias.texto_boton
          ),
        ruta_boton:
          this.textoOpcional(
            valores.experiencias.ruta_boton
          ),
        texto_boton_secundario:
          null,
        ruta_boton_secundario:
          null,
        orden:
          30,
        activo:
          true,
        metadata:
          {}
      },

      {
        pagina:
          'home',
        seccion:
          'eventos',
        clave:
          'encabezado',
        idioma:
          'es',
        etiqueta:
          this.textoOpcional(
            valores.eventos.etiqueta
          ),
        titulo:
          this.textoOpcional(
            valores.eventos.titulo
          ),
        subtitulo:
          null,
        texto:
          null,
        texto_secundario:
          null,
        imagen_url:
          null,
        texto_boton:
          this.textoOpcional(
            valores.eventos.texto_boton
          ),
        ruta_boton:
          this.textoOpcional(
            valores.eventos.ruta_boton
          ),
        texto_boton_secundario:
          null,
        ruta_boton_secundario:
          null,
        orden:
          40,
        activo:
          true,
        metadata: {
          etiqueta_tarjeta:
            String(
              valores.eventos.etiqueta_tarjeta
              ?? ''
            )
              .trim(),
          texto_sin_eventos:
            String(
              valores.eventos.texto_sin_eventos
              ?? ''
            )
              .trim()
        }
      },

      {
        pagina:
          'home',
        seccion:
          'visitanos',
        clave:
          'principal',
        idioma:
          'es',
        etiqueta:
          this.textoOpcional(
            valores.visitanos.etiqueta
          ),
        titulo:
          this.textoOpcional(
            valores.visitanos.titulo
          ),
        subtitulo:
          null,
        texto:
          null,
        texto_secundario:
          null,
        imagen_url:
          null,
        texto_boton:
          this.textoOpcional(
            valores.visitanos.texto_boton
          ),
        ruta_boton:
          null,
        texto_boton_secundario:
          this.textoOpcional(
            valores.visitanos.texto_boton_secundario
          ),
        ruta_boton_secundario:
          this.textoOpcional(
            valores.visitanos.ruta_boton_secundario
          ),
        orden:
          50,
        activo:
          true,
        metadata:
          {}
      }

    ];


    this.guardando =
      true;


    try {

      await this.contenidoService
        .guardarBloques(
          bloques
        );


      this.mensajeExito =
        'Contenido del Home actualizado correctamente.';

    }
    catch (error) {

      console.error(
        'No fue posible guardar el Home:',
        error
      );


      this.mensajeError =
        'No fue posible guardar el contenido del Home.';

    }
    finally {

      this.guardando =
        false;

    }

  }


  async seleccionarImagenIntroduccion(
    event: Event
  ): Promise<void> {

    const input =
      event.target;


    if (
      !(
        input instanceof
        HTMLInputElement
      )
    ) {

      return;

    }


    const archivo =
      input.files?.item(0);


    if (!archivo) {

      input.value =
        '';

      return;

    }


    if (
      !archivo.type.startsWith(
        'image/'
      )
    ) {

      this.mensajeError =
        'El archivo seleccionado no es una imagen.';

      input.value =
        '';

      return;

    }


    if (
      archivo.size >
      this.imagenMaxBytes
    ) {

      this.mensajeError =
        'La imagen no puede superar los 5 MB.';

      input.value =
        '';

      return;

    }


    this.subiendoImagen =
      true;


    this.mensajeError =
      '';


    this.mensajeExito =
      '';


    try {

      const procesada =
        await this.prepararImagen(
          archivo
        );


      const url =
        await this.contenidoService
          .subirImagenContenido(
            procesada,
            'home',
            'introduccion'
          );


      this.formulario
        .get(
          'introduccion.imagen_url'
        )
        ?.setValue(
          url
        );


      this.mensajeExito =
        'Imagen del Home actualizada y optimizada.';

    }
    catch (error) {

      console.error(
        'No fue posible subir la imagen del Home:',
        error
      );


      this.mensajeError =
        error instanceof Error
          ? error.message
          : 'No fue posible subir la imagen.';

    }
    finally {

      this.subiendoImagen =
        false;


      input.value =
        '';

    }

  }


  private async prepararImagen(
    archivo: File
  ): Promise<File> {

    const imagen =
      await this.cargarImagen(
        archivo
      );


    const canvas =
      document.createElement(
        'canvas'
      );


    canvas.width =
      this.imagenAncho;


    canvas.height =
      this.imagenAlto;


    const contexto =
      canvas.getContext(
        '2d'
      );


    if (!contexto) {

      throw new Error(
        'No fue posible procesar la imagen.'
      );

    }


    const escalaFondo =
      Math.max(
        this.imagenAncho
        / imagen.naturalWidth,
        this.imagenAlto
        / imagen.naturalHeight
      )
      * 1.06;


    const fondoAncho =
      imagen.naturalWidth
      * escalaFondo;


    const fondoAlto =
      imagen.naturalHeight
      * escalaFondo;


    contexto.filter =
      'blur(30px) brightness(0.68)';


    contexto.drawImage(
      imagen,
      (
        this.imagenAncho
        - fondoAncho
      ) / 2,
      (
        this.imagenAlto
        - fondoAlto
      ) / 2,
      fondoAncho,
      fondoAlto
    );


    contexto.filter =
      'none';


    const escala =
      Math.min(
        this.imagenAncho
        / imagen.naturalWidth,
        this.imagenAlto
        / imagen.naturalHeight
      );


    const ancho =
      imagen.naturalWidth
      * escala;


    const alto =
      imagen.naturalHeight
      * escala;


    contexto.drawImage(
      imagen,
      (
        this.imagenAncho
        - ancho
      ) / 2,
      (
        this.imagenAlto
        - alto
      ) / 2,
      ancho,
      alto
    );


    const blob =
      await this.canvasABlob(
        canvas
      );


    const nombre =
      archivo.name
        .replace(
          /\.[^/.]+$/,
          ''
        );


    return new File(
      [
        blob
      ],
      `${nombre}-1200x800.webp`,
      {
        type:
          'image/webp'
      }
    );

  }


  private cargarImagen(
    archivo: File
  ): Promise<HTMLImageElement> {

    return new Promise(
      (
        resolve,
        reject
      ) => {

        const url =
          URL.createObjectURL(
            archivo
          );


        const imagen =
          new Image();


        imagen.onload =
          () => {

            URL.revokeObjectURL(
              url
            );

            resolve(
              imagen
            );

          };


        imagen.onerror =
          () => {

            URL.revokeObjectURL(
              url
            );

            reject(
              new Error(
                'No fue posible leer la imagen.'
              )
            );

          };


        imagen.src =
          url;

      }
    );

  }


  private canvasABlob(
    canvas: HTMLCanvasElement
  ): Promise<Blob> {

    return new Promise(
      (
        resolve,
        reject
      ) => {

        canvas.toBlob(
          blob => {

            if (!blob) {

              reject(
                new Error(
                  'No fue posible optimizar la imagen.'
                )
              );

              return;

            }


            resolve(
              blob
            );

          },
          'image/webp',
          0.88
        );

      }
    );

  }


  private metadataTexto(
    bloque: ContenidoPagina,
    clave: string,
    fallback: string
  ): string {

    const valor =
      bloque.metadata?.[clave];


    return typeof valor === 'string'
      && valor.trim()
      ? valor
      : fallback;

  }


  private textoOpcional(
    valor: unknown
  ): string | null {

    const texto =
      String(
        valor
        ?? ''
      )
        .trim();


    return texto
      || null;

  }

}
