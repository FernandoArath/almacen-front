import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Icon } from '../core/icon';
import { AuthService } from '../core/auth.service';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, Icon],
  templateUrl: './login.html',
})
export class Login {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly error = signal(false);
  readonly form = new FormGroup({
    usuario: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  entrar(): void {
    if (this.form.invalid) {
      this.error.set(true);
      return;
    }
    this.error.set(false);
    const { usuario, password } = this.form.getRawValue();
    this.auth
      .iniciar(usuario, password)
      .then(() => this.router.navigateByUrl('/ventas'))
      .catch((e: { error?: { error?: string } }) => {
        this.error.set(true);
        this.toast.mostrar(e.error?.error || 'No fue posible iniciar sesión');
      });
  }
}
