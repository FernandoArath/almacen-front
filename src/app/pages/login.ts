import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Icon } from '../core/icon';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, Icon],
  templateUrl: './login.html',
})
export class Login {
  private readonly router = inject(Router);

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
    // TODO (backend): enviar this.form.getRawValue() a tu API con HttpClient
    // y navegar solo si las credenciales son correctas.
    this.router.navigateByUrl('/ventas');
  }
}
