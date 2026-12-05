import {
  Component
} from '@angular/core';

import {
  CommonModule
} from '@angular/common';

import {
  RouterOutlet, Router
} from '@angular/router';

import {
  NavbarComponent
} from './shared/navbar/navbar.component';

import { AsistenteWidgetComponent } from './shared/asistente-widget/asistente-widget.component';
import { SiteFooterComponent } from './shared/site-footer/site-footer.component';



@Component({
  selector:
    'app-root',

  standalone:
    true,

  imports: [
    CommonModule,
    RouterOutlet,
    NavbarComponent,
    SiteFooterComponent,
    AsistenteWidgetComponent
  ],

  templateUrl:
    './app.component.html',

  styleUrl:
    './app.component.css'
})
export class AppComponent {
  constructor(private router: Router) {}
  get esAreaAdmin(): boolean { return this.router.url === '/admin' || this.router.url.startsWith('/admin/'); }


  title:
    string =
      'Jardin-Botanico';

}