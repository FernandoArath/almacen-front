import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { DataService } from '../core/data.service';
import { Icon } from '../core/icon';
import { MetodoPago } from '../core/models';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-carrito',
  imports: [CurrencyPipe, RouterLink, Icon],
  templateUrl: './carrito.html',
})
export class Carrito {
  protected readonly data = inject(DataService);
  private readonly toast = inject(ToastService);

  readonly metodos: MetodoPago[] = ['Efectivo', 'Tarjeta', 'Transferencia'];
  readonly pago = signal<MetodoPago>('Efectivo');
  readonly recibido = signal<number | null>(null);

  readonly conteo = computed(() => {
    const n = this.data.lineas().length;
    const a = this.data.totalArticulos();
    return `${n} ${n === 1 ? 'producto' : 'productos'} · ${a} ${a === 1 ? 'artículo' : 'artículos'}`;
  });

  readonly cambio = computed(() => {
    const r = this.recibido();
    return this.pago() === 'Efectivo' && r !== null && r >= this.data.total()
      ? r - this.data.total()
      : 0;
  });

  alEscribirRecibido(valor: string): void {
    const n = parseFloat(valor);
    this.recibido.set(isNaN(n) ? null : n);
  }

  vaciar(): void {
    if (confirm('¿Vaciar el carrito?')) {
      this.data.vaciarCarrito();
      this.toast.mostrar('Carrito vacío');
    }
  }

  finalizar(): void {
    if (!this.data.lineas().length) {
      this.toast.mostrar('El carrito está vacío');
      return;
    }
    if (this.pago() === 'Efectivo' && (this.recibido() ?? 0) < this.data.total()) {
      this.toast.mostrar('El efectivo recibido es menor al total');
      return;
    }
    // TODO (backend): enviar la venta (detalle + total + método de pago) con HttpClient;
    // la base de datos debe descontar el stock.
    this.data
      .finalizarVenta(this.pago(), this.recibido())
      .then(() => {
        this.recibido.set(null);
        this.toast.mostrar('Venta registrada correctamente');
      })
      .catch((e: { message?: string; error?: { error?: string } }) =>
        this.toast.mostrar(e.error?.error || e.message || 'No fue posible registrar la venta'),
      );
  }
}
