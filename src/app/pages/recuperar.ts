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
    correo: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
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
    this.toast.mostrar(
      'La recuperación por correo requiere configurar el servicio de correo del servidor',
    );
  }

  reenviar(): void {
    this.toast.mostrar('Configura el servicio de correo para habilitar esta opción');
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
