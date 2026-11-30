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

  async alternar(id: string): Promise<void> {
    try {
      const u = await this.data.alternarUsuario(id);
      if (u) this.toast.mostrar(`${u.nombre} ${u.activo ? 'reactivado' : 'suspendido'}`);
    } catch {
      this.toast.mostrar('No fue posible actualizar el usuario');
    }
  }

  editar(id: string, nombre: string): void {
    const nuevo = prompt('Nombre completo del usuario', nombre);
    if (nuevo === null || !nuevo.trim()) return;
    this.data
      .editarUsuario(id, nuevo)
      .then(() => this.toast.mostrar('Usuario actualizado'))
      .catch((e: { error?: { error?: string }; message?: string }) =>
        this.toast.mostrar(e.error?.error || e.message || 'No fue posible actualizar el usuario'),
      );
  }
}
