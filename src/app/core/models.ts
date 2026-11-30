/** Modelos de datos. Deben coincidir con las tablas/respuestas de tu backend. */

export interface Producto {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
  minimo: number;
  categoria: string;
  codigo?: string;
  costo?: number;
  imagen?: string;
}

export interface ItemCarrito {
  id: number; // id del producto
  cantidad: number;
}

export interface LineaCarrito {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
  cantidad: number;
}

export interface Usuario {
  id: string;
  nombre: string;
  cargo: string;
  activo: boolean;
}

/** Datos de la persona que tiene la sesión iniciada. */
export interface PerfilUsuario {
  id: string;
  usuario: string;
  nombre: string;
  cargo: string;
  correo: string;
  telefono: string;
  desde: string;
}

export interface Compra {
  id: string;
  fecha: string;
  hora: string;
  monto: number;
  pago?: string;
}

export type MetodoPago = 'Efectivo' | 'Tarjeta' | 'Transferencia';

export interface EstadoProducto {
  texto: string;
  clase: 'ok' | 'warn' | 'danger';
}

export function estadoProducto(p: Producto): EstadoProducto {
  if (p.stock <= 0) return { texto: 'Sin stock', clase: 'danger' };
  if (p.stock <= p.minimo) return { texto: 'Stock bajo', clase: 'warn' };
  return { texto: 'Disponible', clase: 'ok' };
}
