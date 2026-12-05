import {CommonModule} from '@angular/common';
import {Component, Input} from '@angular/core';
import {ActivatedRoute, RouterLink, RouterLinkActive} from '@angular/router';

/** Textos base informativos: sujetos a validación y personalización por el operador de Teya. */
@Component({selector:'app-legal',standalone:true,imports:[CommonModule,RouterLink,RouterLinkActive],templateUrl:'./legal.component.html',styleUrl:'./legal.component.css'})
export class LegalComponent {
  @Input() documento: string | null = null;
  @Input() dentroDeDialogo = false;
  constructor(public route:ActivatedRoute) {}
  get tipo():string {return this.documento || this.route.snapshot.data['tipo'] || 'terminos';}
}
