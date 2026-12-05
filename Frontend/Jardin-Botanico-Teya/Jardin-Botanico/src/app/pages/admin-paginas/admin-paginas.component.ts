import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AdminContenidoPaginasService } from '../../core/services/admin-contenido-paginas.service';
import { ContenidoPaginaPayload } from '../../core/models/contenido-pagina.model';
import { PAGINAS_EDITABLES, PaginaEditable } from '../../core/config/paginas-editables';

@Component({selector:'app-admin-paginas',standalone:true,imports:[CommonModule,ReactiveFormsModule,RouterLink],templateUrl:'./admin-paginas.component.html',styleUrl:'./admin-paginas.component.css'})
export class AdminPaginasComponent implements OnInit {
  pagina?: PaginaEditable;
  readonly paginasDisponibles = PAGINAS_EDITABLES;
  readonly formulario: FormGroup;
  cargando=false; guardando=false; error=''; exito=''; subiendoImagen=false; errorImagen='';
  private registros: import('../../core/models/contenido-pagina.model').ContenidoPagina[]=[];
  grupoAnterior(index:number):boolean {return index===0 || this.pagina?.secciones[index-1].grupo!==this.pagina?.secciones[index].grupo;}
  imagenRespaldo():string { return this.pagina?.pagina === 'eventos' || this.pagina?.pagina === 'experiencias' ? 'assets/J.jpg' : 'assets/jardin.jpg'; }
  esHero(index:number):boolean {return this.pagina?.secciones[index].seccion === 'hero' && this.pagina?.secciones[index].clave === 'principal';}
  esPaquete(index:number):boolean {return this.pagina?.secciones[index].precio_mxn !== undefined;}
  get bloques(): FormArray<FormGroup> { return this.formulario.get('bloques') as FormArray<FormGroup>; }
  constructor(private fb:FormBuilder, private route:ActivatedRoute, private router:Router, private api:AdminContenidoPaginasService) {
    this.formulario = this.fb.group({bloques:this.fb.array<FormGroup>([])});
  }
  ngOnInit(): void {
    // Angular reutiliza este componente al cambiar únicamente :pagina.
    // Escuchar el parámetro asegura que cada editor cargue sus propios datos.
    this.route.paramMap.subscribe(params => {
      this.pagina = PAGINAS_EDITABLES.find(x => x.pagina === params.get('pagina'));
      void this.cargar();
    });
  }

  navegarA(destino: string): void {
    if (this.guardando || this.subiendoImagen || this.cargando) return;
    if (this.formulario.dirty && !window.confirm('Tienes cambios sin guardar. ¿Deseas salir de esta página y descartarlos?')) return;
    void this.router.navigateByUrl(destino);
  }

  async cargar():Promise<void> {
    if(!this.pagina)return;
    this.cargando=true;this.error='';this.exito='';this.bloques.clear();
    try {
      const es = await this.api.obtenerPagina(this.pagina.pagina,'es');
      const registros = es;
      this.registros=registros;
      for(const seccion of this.pagina.secciones){
        const original=registros.find(x=>x.seccion===seccion.seccion&&x.clave===seccion.clave);
        const base=es.find(x=>x.seccion===seccion.seccion&&x.clave===seccion.clave);
        const val=(clave:'etiqueta'|'titulo'|'texto'|'texto_secundario')=>
          original?.[clave]??base?.[clave]??seccion[clave]??'';
        const precioOriginal=es.find(x=>x.seccion===seccion.seccion&&x.clave===seccion.clave);
        const precio=Number(precioOriginal?.metadata?.['precio_mxn'] ?? seccion.precio_mxn ?? 0);
        this.bloques.push(this.fb.group({
          imagen_url:[original?.imagen_url ?? base?.imagen_url ?? ''],
          precio_mxn:[precio,[Validators.min(0),Validators.max(999999)]],
          etiqueta:[val('etiqueta'),[Validators.maxLength(120)]],
          titulo:[val('titulo'),[Validators.required,Validators.maxLength(200)]],
          texto:[val('texto'),[Validators.maxLength(4000)]],
          texto_secundario:[val('texto_secundario'),[Validators.maxLength(4000)]]
        }));
      }
    }catch(e){this.error='No se pudo cargar contenido: '+String(e);}
    finally {this.cargando=false;}
  }
  private async cargarRegistrosSinReiniciar(): Promise<void> {
    if (this.pagina) this.registros = await this.api.obtenerPagina(this.pagina.pagina, 'es');
  }

  async seleccionarImagen(event: Event, index: number): Promise<void> {
    const input = event.target as HTMLInputElement;
    const archivo = input.files?.[0];
    input.value = '';
    if (!archivo || !this.pagina || !this.esHero(index)) return;
    this.errorImagen = ''; this.exito = '';
    const tipos = ['image/jpeg', 'image/png', 'image/webp'];
    if (!tipos.includes(archivo.type) || archivo.size > 5 * 1024 * 1024 || archivo.size === 0) {
      this.errorImagen = 'Selecciona una imagen JPG, PNG o WebP de hasta 5 MB.';
      return;
    }
    this.subiendoImagen = true;
    try {
      const url = await this.api.subirImagenContenido(archivo, this.pagina.pagina, 'hero');
      this.bloques.at(index).get('imagen_url')?.setValue(url);
      this.exito = 'Imagen subida. Pulsa «Guardar cambios» para publicarla.';
    } catch (e) {
      this.errorImagen = 'No se pudo subir la fotografía: ' + (e instanceof Error ? e.message : String(e));
    } finally { this.subiendoImagen = false; }
  }
  quitarImagen(index: number): void {
    this.bloques.at(index).get('imagen_url')?.setValue('');
    this.exito = 'Se usará la fotografía predeterminada al guardar los cambios.';
  }

  async guardar():Promise<void> {
    if(!this.pagina || this.formulario.invalid || this.subiendoImagen)return;
    this.guardando=true;this.error='';this.exito='';
    try {
      const contenido:ContenidoPaginaPayload[] = this.pagina.secciones.map((x,i)=>{
        const item=this.bloques.at(i).getRawValue();
        const previo=this.registros.find(r=>r.seccion===x.seccion && r.clave===x.clave);
        const metadata={...(previo?.metadata ?? {})};
        if (x.precio_mxn !== undefined) {
          metadata['precio_mxn']=Number(item.precio_mxn);
        }
        return {pagina:this.pagina!.pagina,seccion:x.seccion,clave:x.clave,idioma:'es',
          etiqueta:item.etiqueta||null,titulo:item.titulo||null,subtitulo:previo?.subtitulo??null,
          texto:item.texto||null,texto_secundario:item.texto_secundario||null,
          imagen_url:item.imagen_url?.trim() || null,texto_boton:previo?.texto_boton??null,
          ruta_boton:previo?.ruta_boton??null,texto_boton_secundario:previo?.texto_boton_secundario??null,
          ruta_boton_secundario:previo?.ruta_boton_secundario??null,orden:(i+1)*10,activo:true,metadata};
      });
      await this.api.guardarBloques(contenido);
      this.exito='Cambios guardados. Ya están disponibles en la página pública.';
      this.formulario.markAsPristine();
      try { await this.cargarRegistrosSinReiniciar(); } catch(e) { console.warn('Guardado correcto; no se pudo refrescar el editor',e); }
    }catch(e){this.error='No fue posible guardar: '+String(e);}
    finally{this.guardando=false;}
  }
}
