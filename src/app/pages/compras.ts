import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';

import { DataService } from '../core/data.service';
import { Icon } from '../core/icon';

@Component({
  selector: 'app-compras',
  imports: [CurrencyPipe, Icon],
  templateUrl: './compras.html',
})
export class Compras {
  private readonly data = inject(DataService);
  private readonly porPagina = 8;

  readonly busqueda = signal('');
  private readonly pagina = signal(1);

  readonly filtradas = computed(() => {
    const t = this.busqueda().trim().toLowerCase().replace('$', '');
    if (!t) return this.data.compras();
    return this.data
      .compras()
      .filter((c) => c.id.toLowerCase().includes(t) || c.fecha.includes(t) || String(c.monto).includes(t));
  });

  readonly paginas = computed(() => Math.max(1, Math.ceil(this.filtradas().length / this.porPagina)));
  readonly paginaActual = computed(() => Math.min(this.pagina(), this.paginas()));

  readonly filas = computed(() => {
    const desde = (this.paginaActual() - 1) * this.porPagina;
    return this.filtradas().slice(desde, desde + this.porPagina);
  });

  /** Botones de página visibles (3 a la vez). */
  readonly ventana = computed(() => {
    const total = this.paginas();
    const ini = Math.max(1, Math.min(this.paginaActual() - 1, total - 2));
    const out: number[] = [];
    for (let i = ini; i <= Math.min(total, ini + 2); i++) out.push(i);
    return out;
  });

  readonly resumen = computed(() => {
    const total = this.filtradas().length;
    if (!total) return 'Mostrando 0 compras';
    const desde = (this.paginaActual() - 1) * this.porPagina;
    return `Mostrando ${desde + 1}–${desde + this.filas().length} de ${total} compras`;
  });

  buscar(valor: string): void {
    this.busqueda.set(valor);
    this.pagina.set(1);
  }

  ir(n: number): void {
    this.pagina.set(Math.min(Math.max(1, n), this.paginas()));
  }
}
