import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Icon } from '../core/icon';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-recuperar',
  imports: [ReactiveFormsModule, RouterLink, Icon],
  templateUrl: './recuperar.html',
})
export class Recuperar {
  private readonly toast = inject(ToastService);
  private timer?: ReturnType<typeof setInterval>;

  readonly form = new FormGroup({
    correo: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
  });
  readonly error = signal(false);
  readonly enviado = signal(false);
  readonly segundos = signal(0);
  readonly textoConteo = computed(() =>
    this.segundos() > 0 ? `Podrás reenviarlo en 0:${String(this.segundos()).padStart(2, '0')}` : '',
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  enviar(): void {
    if (this.form.invalid) {
      this.error.set(true);
      return;
    }
    this.error.set(false);
    // TODO (backend): pedir a tu API que envíe el correo de recuperación.
    this.enviado.set(true);
    this.iniciarConteo();
  }

  reenviar(): void {
    // TODO (backend): volver a pedir el envío del enlace.
    this.toast.mostrar('Enlace reenviado');
    this.iniciarConteo();
  }

  private iniciarConteo(): void {
    clearInterval(this.timer);
    this.segundos.set(45);
    this.timer = setInterval(() => {
      this.segundos.update((s) => s - 1);
      if (this.segundos() <= 0) clearInterval(this.timer);
    }, 1000);
  }
}
