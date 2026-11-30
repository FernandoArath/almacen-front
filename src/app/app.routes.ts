import { Routes } from '@angular/router';
import { Shell } from './core/shell';
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './core/auth.service';

const sesionRequerida: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return (await auth.asegurarSesion()) || router.createUrlTree(['/login']);
};

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },

  // Pantallas sin menú lateral
  {
    path: 'login',
    title: 'Iniciar sesión',
    loadComponent: () => import('./pages/login').then((m) => m.Login),
  },
  {
    path: 'recuperar',
    title: 'Recuperar contraseña',
    loadComponent: () => import('./pages/recuperar').then((m) => m.Recuperar),
  },
  {
    path: 'ayuda',
    title: 'Centro de ayuda',
    loadComponent: () => import('./pages/ayuda').then((m) => m.Ayuda),
  },

  // Pantallas con menú lateral (Shell). `data.titulo` es el encabezado de la barra superior.
  {
    path: '',
    component: Shell,
    canActivate: [sesionRequerida],
    children: [
      {
        path: 'ventas',
        title: 'Ventas',
        data: { titulo: 'Ventas' },
        loadComponent: () => import('./pages/ventas').then((m) => m.Ventas),
      },
      {
        path: 'carrito',
        title: 'Carrito',
        data: { titulo: 'Carrito' },
        loadComponent: () => import('./pages/carrito').then((m) => m.Carrito),
      },
      {
        path: 'compras',
        title: 'Compras',
        data: { titulo: 'Compras' },
        loadComponent: () => import('./pages/compras').then((m) => m.Compras),
      },
      {
        path: 'almacen',
        title: 'Almacén',
        data: { titulo: 'Almacén' },
        loadComponent: () => import('./pages/almacen').then((m) => m.Almacen),
      },
      {
        path: 'perfil',
        title: 'Perfil',
        data: { titulo: 'Perfil' },
        loadComponent: () => import('./pages/perfil').then((m) => m.Perfil),
      },
      {
        path: 'usuarios',
        title: 'Usuarios',
        data: { titulo: 'Usuarios' },
        loadComponent: () => import('./pages/usuarios').then((m) => m.Usuarios),
      },
    ],
  },

  { path: '**', redirectTo: 'login' },
];
