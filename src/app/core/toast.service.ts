import { Injectable, signal } from '@angular/core';

/** Mensaje flotante (toast) que se muestra unos segundos. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly mensaje = signal('');
  readonly visible = signal(false);
  private timer?: ReturnType<typeof setTimeout>;

  mostrar(texto: string): void {
    this.mensaje.set(texto);
    this.visible.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.visible.set(false), 2600);
  }
}
