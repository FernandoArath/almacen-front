import { Injectable, computed, effect, signal } from '@angular/core';

import {
  Compra,
  ItemCarrito,
  LineaCarrito,
  MetodoPago,
  PerfilUsuario,
  Producto,
  Usuario,
} from './models';

/* ==========================================================================
   DataService: único lugar donde viven los datos de la aplicación.

   AHORA: guarda todo en localStorage para simular la base de datos.
   DESPUÉS (backend): reemplaza el contenido de cada método por una llamada
   con HttpClient. Los componentes no necesitan cambiar. Ejemplo:

     private http = inject(HttpClient);
     private api = 'http://localhost:3000/api';

     cargarProductos() {
       this.http.get<Producto[]>(`${this.api}/productos`)
         .subscribe((lista) => this.productos.set(lista));
     }

     agregarProducto(p: Omit<Producto, 'id'>) {
       this.http.post<Producto>(`${this.api}/productos`, p)
         .subscribe((nuevo) => this.productos.update((l) => [...l, nuevo]));
     }
   ========================================================================== */

const PREFIJO = 'tienda.';

function leer<T>(clave: string, porDefecto: T): T {
  try {
    const v = localStorage.getItem(PREFIJO + clave);
    return v === null ? structuredClone(porDefecto) : (JSON.parse(v) as T);
  } catch {
    return structuredClone(porDefecto);
  }
}

function guardar(clave: string, valor: unknown): void {
  try {
    localStorage.setItem(PREFIJO + clave, JSON.stringify(valor));
  } catch {
    /* sin almacenamiento disponible */
  }
}

/* ---------- Datos de ejemplo (tomados del mockup) ---------- */
const PRODUCTOS_INICIALES: Producto[] = [
  { id: 1, nombre: 'Refresco de cola 600 ml', precio: 20, stock: 96, minimo: 10, categoria: 'Bebidas' },
  { id: 2, nombre: 'Papas fritas 45 g', precio: 19, stock: 60, minimo: 10, categoria: 'Botanas' },
  { id: 3, nombre: 'Pan de caja blanco', precio: 42, stock: 24, minimo: 10, categoria: 'Panadería' },
  { id: 4, nombre: 'Leche entera 1 L', precio: 27.5, stock: 48, minimo: 10, categoria: 'Lácteos' },
  { id: 5, nombre: 'Huevo blanco (12 pzas)', precio: 48, stock: 6, minimo: 10, categoria: 'Abarrotes' },
  { id: 6, nombre: 'Arroz 1 kg', precio: 28, stock: 40, minimo: 10, categoria: 'Abarrotes' },
  { id: 7, nombre: 'Aceite vegetal 900 ml', precio: 46, stock: 0, minimo: 10, categoria: 'Abarrotes' },
  { id: 8, nombre: 'Papel higiénico (4 rollos)', precio: 38, stock: 35, minimo: 10, categoria: 'Higiene' },
];

const CARRITO_INICIAL: ItemCarrito[] = [
  { id: 1, cantidad: 2 },
  { id: 2, cantidad: 3 },
  { id: 4, cantidad: 2 },
  { id: 5, cantidad: 1 },
];

const USUARIOS_INICIALES: Usuario[] = [
  { id: 'U-001', nombre: 'Marcela Hernández Cruz', cargo: 'Administradora', activo: true },
  { id: 'U-002', nombre: 'Jorge Luis Ramírez', cargo: 'Encargado de almacén', activo: true },
  { id: 'U-003', nombre: 'Ana Sofía Martínez', cargo: 'Cajera', activo: true },
  { id: 'U-004', nombre: 'Carlos Eduardo Pérez', cargo: 'Cajero', activo: true },
  { id: 'U-005', nombre: 'Lucía Fernanda Torres', cargo: 'Cajera', activo: false },
  { id: 'U-006', nombre: 'Miguel Ángel Santos', cargo: 'Repartidor', activo: true },
  { id: 'U-007', nombre: 'Daniela Ruiz Vásquez', cargo: 'Auxiliar de almacén', activo: true },
];

// TODO (backend): sustituir por los datos del usuario que inició sesión
const PERFIL_INICIAL: PerfilUsuario = {
  id: 'U-001',
  usuario: 'mhernandez',
  nombre: 'Marcela Hernández Cruz',
  cargo: 'Administradora',
  correo: 'marcela.hernandez@tienda.com',
  telefono: '55 1234 5678',
  desde: '12/03/2025',
};

const COMPRAS_FIJAS: [string, string, string, number][] = [
  ['C-00124', '20/10/2026', '09:12 a. m.', 200],
  ['C-00123', '20/10/2026', '08:47 a. m.', 86.5],
  ['C-00122', '19/10/2026', '06:31 p. m.', 312],
  ['C-00121', '19/10/2026', '04:05 p. m.', 54],
  ['C-00120', '19/10/2026', '01:22 p. m.', 148.5],
  ['C-00119', '19/10/2026', '11:40 a. m.', 96],
  ['C-00118', '18/10/2026', '07:15 p. m.', 275],
  ['C-00117', '18/10/2026', '05:02 p. m.', 63.5],
];

const pad = (n: number, largo = 2) => String(n).padStart(largo, '0');
const compraId = (n: number) => 'C-' + pad(n, 5);
const fechaCorta = (d: Date) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
const hora12 = (h: number, m: number) =>
  `${pad(((h + 11) % 12) + 1)}:${pad(m)} ${h >= 12 ? 'p. m.' : 'a. m.'}`;

/** Historial de ejemplo: las 8 compras del mockup + hasta completar 124. */
function generarComprasBase(): Compra[] {
  const lista: Compra[] = COMPRAS_FIJAS.map(([id, fecha, hora, monto]) => ({ id, fecha, hora, monto }));
  for (let n = 116; n >= 1; n--) {
    const k = 116 - n;
    const d = new Date(2026, 9, 18 - Math.floor(k / 5));
    lista.push({
      id: compraId(n),
      fecha: fechaCorta(d),
      hora: hora12(19 - (k % 5) * 2, (k * 17) % 60),
      monto: Math.round((40 + ((n * 53) % 300)) * 2) / 2,
    });
  }
  return lista;
}
const COMPRAS_BASE = generarComprasBase();

@Injectable({ providedIn: 'root' })
export class DataService {
  readonly productos = signal<Producto[]>(leer('productos', PRODUCTOS_INICIALES));
  readonly carrito = signal<ItemCarrito[]>(leer('carrito', CARRITO_INICIAL));
  readonly usuarios = signal<Usuario[]>(leer('usuarios', USUARIOS_INICIALES));
  readonly perfil = signal<PerfilUsuario>(leer('perfil', PERFIL_INICIAL));
  private readonly comprasNuevas = signal<Compra[]>(leer('comprasNuevas', []));

  /** Las ventas recién finalizadas aparecen primero. */
  readonly compras = computed<Compra[]>(() => [...this.comprasNuevas().slice().reverse(), ...COMPRAS_BASE]);

  /** Carrito cruzado con los productos (nombre, precio, stock). */
  readonly lineas = computed<LineaCarrito[]>(() => {
    const productos = this.productos();
    return this.carrito().flatMap((item) => {
      const p = productos.find((x) => x.id === item.id);
      if (!p) return [];
      return [{
        id: p.id,
        nombre: p.nombre,
        precio: p.precio,
        stock: p.stock,
        cantidad: Math.min(item.cantidad, Math.max(p.stock, 1)),
      }];
    });
  });
  readonly totalArticulos = computed(() => this.lineas().reduce((s, l) => s + l.cantidad, 0));
  readonly total = computed(() => this.lineas().reduce((s, l) => s + l.cantidad * l.precio, 0));

  constructor() {
    // Cada cambio se guarda solo (simula la base de datos)
    effect(() => guardar('productos', this.productos()));
    effect(() => guardar('carrito', this.carrito()));
    effect(() => guardar('usuarios', this.usuarios()));
    effect(() => guardar('perfil', this.perfil()));
    effect(() => guardar('comprasNuevas', this.comprasNuevas()));
  }

  /* ---------------- Carrito ---------------- */

  /** Devuelve cuántas piezas se agregaron realmente (se limita al stock). */
  agregarAlCarrito(idProducto: number, cantidad: number): number {
    const p = this.productos().find((x) => x.id === idProducto);
    if (!p) return 0;
    const actual = this.carrito().find((i) => i.id === idProducto)?.cantidad ?? 0;
    const nueva = Math.min(actual + cantidad, p.stock);
    if (nueva === actual) return 0;
    this.carrito.update((c) =>
      actual === 0
        ? [...c, { id: idProducto, cantidad: nueva }]
        : c.map((i) => (i.id === idProducto ? { ...i, cantidad: nueva } : i)),
    );
    return nueva - actual;
  }

  cambiarCantidad(idProducto: number, delta: number): void {
    const p = this.productos().find((x) => x.id === idProducto);
    if (!p) return;
    this.carrito.update((c) =>
      c.map((i) =>
        i.id === idProducto ? { ...i, cantidad: Math.min(Math.max(1, i.cantidad + delta), p.stock) } : i,
      ),
    );
  }

  quitarDelCarrito(idProducto: number): void {
    this.carrito.update((c) => c.filter((i) => i.id !== idProducto));
  }

  vaciarCarrito(): void {
    this.carrito.set([]);
  }

  /** Registra la venta, descuenta el stock y vacía el carrito. Devuelve el total cobrado. */
  finalizarVenta(pago: MetodoPago): number {
    const lineas = this.lineas();
    const total = this.total();
    this.productos.update((ps) =>
      ps.map((p) => {
        const l = lineas.find((x) => x.id === p.id);
        return l ? { ...p, stock: Math.max(0, p.stock - l.cantidad) } : p;
      }),
    );
    const ahora = new Date();
    this.comprasNuevas.update((c) => [
      ...c,
      {
        id: compraId(124 + c.length + 1),
        fecha: fechaCorta(ahora),
        hora: hora12(ahora.getHours(), ahora.getMinutes()),
        monto: total,
        pago,
      },
    ]);
    this.carrito.set([]);
    return total;
  }

  /* ---------------- Almacén ---------------- */

  agregarProducto(nuevo: Omit<Producto, 'id'>): void {
    this.productos.update((ps) => [...ps, { ...nuevo, id: ps.reduce((m, p) => Math.max(m, p.id), 0) + 1 }]);
  }

  agregarStock(idProducto: number, cantidad: number): void {
    this.productos.update((ps) => ps.map((p) => (p.id === idProducto ? { ...p, stock: p.stock + cantidad } : p)));
  }

  /* ---------------- Usuarios ---------------- */

  alternarUsuario(id: string): Usuario | undefined {
    this.usuarios.update((us) => us.map((u) => (u.id === id ? { ...u, activo: !u.activo } : u)));
    return this.usuarios().find((u) => u.id === id);
  }

  /* ---------------- Perfil ---------------- */

  actualizarPerfil(cambios: Pick<PerfilUsuario, 'nombre' | 'correo' | 'telefono'>): void {
    const actual = this.perfil();
    this.perfil.set({ ...actual, ...cambios });
    // Si el usuario también aparece en la lista de Usuarios, se mantiene el mismo nombre
    this.usuarios.update((us) => us.map((u) => (u.id === actual.id ? { ...u, nombre: cambios.nombre } : u)));
  }
}
