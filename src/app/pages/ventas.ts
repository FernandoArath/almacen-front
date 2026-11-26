import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { DataService } from '../core/data.service';
import { Icon } from '../core/icon';
import { Producto } from '../core/models';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-ventas',
  imports: [CurrencyPipe, RouterLink, Icon],
  templateUrl: './ventas.html',
})
export class Ventas {
  private readonly data = inject(DataService);
  private readonly toast = inject(ToastService);

  readonly busqueda = signal('');
  /** Cantidad elegida en cada tarjeta (id de producto -> cantidad). */
  private readonly cantidades = signal<Record<number, number>>({});

  readonly productos = computed(() => {
    const t = this.busqueda().trim().toLowerCase();
    return this.data.productos().filter((p) => p.nombre.toLowerCase().includes(t));
  });

  cantidad(p: Producto): number {
    return Math.min(this.cantidades()[p.id] ?? 1, Math.max(p.stock, 1));
  }

  cambiar(p: Producto, delta: number): void {
    const n = Math.min(Math.max(1, this.cantidad(p) + delta), p.stock);
    this.cantidades.update((c) => ({ ...c, [p.id]: n }));
  }

  agregar(p: Producto): void {
    const pedidas = this.cantidad(p);
    const agregadas = this.data.agregarAlCarrito(p.id, pedidas);
    if (agregadas === 0) this.toast.mostrar('Ya tienes todo el stock disponible en el carrito');
    else if (agregadas < pedidas) this.toast.mostrar('Se agregó hasta el stock disponible');
    else this.toast.mostrar(`${agregadas} × ${p.nombre} al carrito`);
    this.cantidades.update((c) => ({ ...c, [p.id]: 1 }));
  }
}
