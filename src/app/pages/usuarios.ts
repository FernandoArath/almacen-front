import { Component, computed, inject } from '@angular/core';

import { DataService } from '../core/data.service';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-usuarios',
  templateUrl: './usuarios.html',
})
export class Usuarios {
  protected readonly data = inject(DataService);
  private readonly toast = inject(ToastService);

  readonly resumen = computed(() => {
    const total = this.data.usuarios().length;
    const activos = this.data.usuarios().filter((u) => u.activo).length;
    const susp = total - activos;
    return `${total} usuarios · ${activos} ${activos === 1 ? 'activo' : 'activos'} · ${susp} ${susp === 1 ? 'suspendido' : 'suspendidos'}`;
  });

  iniciales(nombre: string): string {
    return nombre
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w.charAt(0).toUpperCase())
      .join('');
  }

  alternar(id: string): void {
    // TODO (backend): actualizar el estado del usuario en la base de datos.
    const u = this.data.alternarUsuario(id);
    if (u) this.toast.mostrar(`${u.nombre} ${u.activo ? 'reactivado' : 'suspendido'}`);
  }

  editar(): void {
    this.toast.mostrar('Editar usuario: formulario pendiente (no está en el mockup)');
  }
}
