import { CommonModule } from '@angular/common';
import { Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FichaBotanica, FichasBotanicasService } from '../../core/services/fichas-botanicas.service';

@Component({selector:'app-flora-ficha',standalone:true,imports:[CommonModule,RouterLink],
 templateUrl:'./flora-ficha.component.html',styleUrl:'./flora-ficha.component.css'})
export class FloraFichaComponent implements OnInit {
 ficha:FichaBotanica|null=null;
 cargando=true;
 error='';
 fotoAbierta=false;
 @ViewChild('botonAbrirFoto') botonAbrirFoto?: ElementRef<HTMLButtonElement>;
 @ViewChild('cerrarFoto') cerrarFoto?: ElementRef<HTMLButtonElement>;
 @ViewChild('fotoDialog') fotoDialog?: ElementRef<HTMLDialogElement>;
 constructor(private readonly route:ActivatedRoute,private readonly api:FichasBotanicasService){}
 async ngOnInit():Promise<void>{
  const slug=this.route.snapshot.paramMap.get('slug') || '';
  try {
   this.ficha=await this.api.porSlug(slug);
   if(!this.ficha)this.error='Esta ficha no existe o no está publicada.';
  } catch {
   this.error='No pudimos cargar la ficha. Revisa tu conexión e inténtalo de nuevo.';
  } finally {this.cargando=false;}
 }
 abrirFotografia():void {
  if (!this.ficha?.imagen_url) return;
  const dialog=this.fotoDialog?.nativeElement;
  if (!dialog || dialog.open) return;
  dialog.showModal();
  this.fotoAbierta=true;
  this.cerrarFoto?.nativeElement.focus();
 }
 cerrarFotografia():void {
  this.fotoDialog?.nativeElement.close();
 }
 alCerrarDialogo():void {
  this.fotoAbierta=false;
  this.botonAbrirFoto?.nativeElement.focus();
 }
}
