import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';

import { Icon, NombreIcono } from './icon';
import { ToastService } from './toast.service';

interface OpcionMenu {
  ruta: string;
  texto: string;
  icono: NombreIcono;
}

/** Marco con menú lateral y barra superior para las pantallas internas. */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon],
  templateUrl: './shell.html',
})
export class Shell {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);
  private readonly movil = window.matchMedia('(max-width: 900px)');

  readonly opciones: OpcionMenu[] = [
    { ruta: '/ventas', texto: 'Ventas', icono: 'trend' },
    { ruta: '/carrito', texto: 'Carrito', icono: 'cart' },
    { ruta: '/compras', texto: 'Compras', icono: 'bag' },
    { ruta: '/almacen', texto: 'Almacén', icono: 'box' },
    { ruta: '/usuarios', texto: 'Usuarios', icono: 'users' },
  ];

  /** Escritorio: oculta el menú. Móvil: lo abre como cajón. */
  readonly cerrado = signal(false);
  readonly abierto = signal(false);

  /** Título de la barra superior: viene de `data.titulo` en app.routes.ts */
  readonly titulo = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.leerTitulo()),
      startWith(this.leerTitulo()),
    ),
    { initialValue: '' },
  );

  constructor() {
    // En móvil, al navegar se cierra el cajón
    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(() => this.abierto.set(false));
  }

  alternarMenu(): void {
    if (this.movil.matches) this.abierto.update((v) => !v);
    else this.cerrado.update((v) => !v);
  }

  perfil(e: Event): void {
    e.preventDefault();
    this.toast.mostrar('Perfil: pantalla pendiente (no está en el mockup)');
  }

  private leerTitulo(): string {
    // Se lee del snapshot del padre: el árbol de rutas ya está completo cuando se crea el Shell
    return this.route.snapshot.firstChild?.data['titulo'] ?? '';
  }
}
