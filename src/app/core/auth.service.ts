import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from './api.service';

export interface UsuarioSesion {
  idUsuario: number;
  nombre: string;
  apellidos: string;
  usuario: string;
  status: string;
  idRol: number;
  rol: string;
  correo?: string;
  telefono?: string;
  desde?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  readonly usuario = signal<UsuarioSesion | null>(null);
  private comprobada = false;
  private comprobando?: Promise<boolean>;

  async iniciar(usuario: string, contrasena: string): Promise<void> {
    const u = await this.api.post<UsuarioSesion>('/login', { usuario, contrasena });
    this.usuario.set(u);
    this.comprobada = true;
  }

  async asegurarSesion(): Promise<boolean> {
    if (this.comprobada) return !!this.usuario();
    if (!this.comprobando)
      this.comprobando = this.api
        .get<UsuarioSesion>('/sesion')
        .then((u) => {
          this.usuario.set(u);
          this.comprobada = true;
          return true;
        })
        .catch(() => {
          this.usuario.set(null);
          this.comprobada = true;
          return false;
        })
        .finally(() => {
          this.comprobando = undefined;
        });
    return this.comprobando;
  }

  async cerrar(): Promise<void> {
    try {
      await this.api.post('/logout', {});
    } catch {
      /* La sesión local se descarta incluso si el servidor no responde. */
    } finally {
      this.usuario.set(null);
      this.comprobada = true;
      await this.router.navigateByUrl('/login');
    }
  }
}
