import { Component, computed, inject } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { DataService } from '../core/data.service';
import { Icon } from '../core/icon';
import { ToastService } from '../core/toast.service';

/** La confirmación debe ser igual a la contraseña nueva. */
function coinciden(grupo: AbstractControl): ValidationErrors | null {
  const nueva = grupo.get('nueva')?.value;
  const confirmar = grupo.get('confirmar')?.value;
  return nueva && confirmar && nueva !== confirmar ? { noCoinciden: true } : null;
}

@Component({
  selector: 'app-perfil',
  imports: [ReactiveFormsModule, Icon],
  templateUrl: './perfil.html',
})
export class Perfil {
  protected readonly data = inject(DataService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly iniciales = computed(() =>
    this.data
      .perfil()
      .nombre.split(/\s+/)
      .slice(0, 2)
      .map((w) => w.charAt(0).toUpperCase())
      .join(''),
  );

  readonly formDatos = new FormGroup({
    nombre: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(3)] }),
    correo: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    telefono: new FormControl('', { nonNullable: true, validators: [Validators.pattern(/^[0-9 +()-]{8,15}$/)] }),
  });

  readonly formClave = new FormGroup(
    {
      actual: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      nueva: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(8)] }),
      confirmar: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    },
    { validators: coinciden },
  );

  constructor() {
    this.restaurar();
  }

  /** Vuelve a poner en el formulario los datos guardados. */
  restaurar(): void {
    const p = this.data.perfil();
    this.formDatos.reset({ nombre: p.nombre, correo: p.correo, telefono: p.telefono });
  }

  guardarDatos(): void {
    if (this.formDatos.invalid) {
      this.formDatos.markAllAsTouched();
      this.toast.mostrar('Revisa los campos marcados');
      return;
    }
    const v = this.formDatos.getRawValue();
    // TODO (backend): PUT/PATCH del perfil con HttpClient (dentro de DataService).
    this.data.actualizarPerfil({ nombre: v.nombre.trim(), correo: v.correo.trim(), telefono: v.telefono.trim() });
    this.toast.mostrar('Datos actualizados');
  }

  cambiarClave(): void {
    if (this.formClave.invalid) {
      this.formClave.markAllAsTouched();
      this.toast.mostrar('Revisa los campos marcados');
      return;
    }
    // TODO (backend): enviar contraseña actual y nueva a tu API. Nunca guardes contraseñas en el front.
    this.formClave.reset();
    this.toast.mostrar('Contraseña actualizada');
  }

  cerrarSesion(): void {
    // TODO (backend): invalidar la sesión / borrar el token.
    this.router.navigateByUrl('/login');
  }
}
