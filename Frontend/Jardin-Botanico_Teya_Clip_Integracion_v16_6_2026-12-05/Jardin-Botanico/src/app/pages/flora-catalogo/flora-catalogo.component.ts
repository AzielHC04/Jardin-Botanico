import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FichaBotanica, FichasBotanicasService } from '../../core/services/fichas-botanicas.service';

@Component({
  selector: 'app-flora-catalogo', standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './flora-catalogo.component.html', styleUrl: './flora-catalogo.component.css'
})
export class FloraCatalogoComponent implements OnInit {
  fichas: FichaBotanica[] = [];
  cargando = true;
  error = '';
  busqueda = '';
  familia = '';
  constructor(private readonly api: FichasBotanicasService) {}

  get familias(): string[] {
    return [...new Set(this.fichas.map(f => (f.familia ?? '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
  }
  get filtradas(): FichaBotanica[] {
    const texto = this.busqueda.trim().toLocaleLowerCase('es');
    return this.fichas.filter(f => {
      if (this.familia && f.familia !== this.familia) return false;
      if (!texto) return true;
      return [f.nombre_comun, f.nombre_cientifico, f.familia, f.descripcion]
        .some(v => (v ?? '').toLocaleLowerCase('es').includes(texto));
    });
  }
  limpiar(): void { this.busqueda = ''; this.familia = ''; }
  async ngOnInit(): Promise<void> { await this.cargar(); }
  async cargar(): Promise<void> {
    this.cargando = true;
    this.error = '';
    try { this.fichas = await this.api.listar(); }
    catch { this.error = 'No pudimos consultar las especies en este momento. Inténtalo de nuevo.'; }
    finally { this.cargando = false; }
  }
}
