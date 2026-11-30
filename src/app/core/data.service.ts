import { Injectable, computed, inject, signal } from '@angular/core';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';
import { ToastService } from './toast.service';
import {
  Compra,
  ItemCarrito,
  LineaCarrito,
  MetodoPago,
  PerfilUsuario,
  Producto,
  Usuario,
} from './models';

interface ApiProducto {
  idProducto: number;
  nombre: string;
  codigoBarras?: string;
  imagen?: string;
  precio: number;
  costoCompra?: number;
  stock: number;
  stockMinimo: number;
  idCategoria: number;
  categoria: string;
}
interface ApiCategoria {
  id: number;
  nombre: string;
}
interface ApiCompra {
  idCompra: number;
  fecha: string;
  total: number;
  metodoTransaccion?: string;
}
interface ApiUsuario {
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
interface ApiProveedor {
  idProveedor: number;
  nombre: string;
}

const CARRITO_KEY = 'tienda.carrito';
function leerCarrito(): ItemCarrito[] {
  try {
    return JSON.parse(localStorage.getItem(CARRITO_KEY) || '[]') as ItemCarrito[];
  } catch {
    return [];
  }
}

@Injectable({ providedIn: 'root' })
export class DataService {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  readonly productos = signal<Producto[]>([]);
  readonly carrito = signal<ItemCarrito[]>(leerCarrito());
  readonly usuarios = signal<Usuario[]>([]);
  readonly perfil = signal<PerfilUsuario>({
    id: '',
    usuario: '',
    nombre: '',
    cargo: '',
    correo: '',
    telefono: '',
    desde: '',
  });
  readonly compras = signal<Compra[]>([]);
  readonly categorias = signal<ApiCategoria[]>([]);
  readonly proveedores = signal<ApiProveedor[]>([]);
  readonly cargando = signal(false);
  readonly error = signal('');
  private loaded = false;

  readonly lineas = computed<LineaCarrito[]>(() =>
    this.carrito().flatMap((i) => {
      const p = this.productos().find((x) => x.id === i.id);
      return p && p.stock > 0
        ? [
            {
              id: p.id,
              nombre: p.nombre,
              precio: p.precio,
              stock: p.stock,
              cantidad: Math.min(i.cantidad, p.stock),
            },
          ]
        : [];
    }),
  );
  readonly totalArticulos = computed(() => this.lineas().reduce((s, l) => s + l.cantidad, 0));
  readonly total = computed(() => this.lineas().reduce((s, l) => s + l.cantidad * l.precio, 0));

  async cargar(): Promise<void> {
    if (this.loaded) return;
    this.cargando.set(true);
    this.error.set('');
    try {
      const [ps, cs, us, vs, provs] = await Promise.all([
        this.api.get<ApiProducto[]>('/productos'),
        this.api.get<ApiCategoria[]>('/categorias'),
        this.api.get<ApiUsuario[]>('/usuarios'),
        this.api.get<ApiCompra[]>('/compras'),
        this.api.get<ApiProveedor[]>('/proveedores'),
      ]);
      this.categorias.set(cs);
      this.proveedores.set(provs);
      this.productos.set(ps.map((p) => this.mapProducto(p)));
      this.usuarios.set(us.map((u) => this.mapUsuario(u)));
      this.compras.set(vs.map((v) => this.mapCompra(v)));
      this.setPerfil(this.auth.usuario());
      this.loaded = true;
      this.carrito.update((items) =>
        items
          .filter((i) => this.productos().some((p) => p.id === i.id && p.stock > 0))
          .map((i) => ({
            ...i,
            cantidad: Math.min(i.cantidad, this.productos().find((p) => p.id === i.id)!.stock),
          })),
      );
    } catch (e) {
      this.error.set(this.mensaje(e));
      this.toast.mostrar(this.error());
    } finally {
      this.cargando.set(false);
    }
  }

  private mapProducto(p: ApiProducto): Producto {
    return {
      id: p.idProducto,
      nombre: p.nombre,
      precio: Number(p.precio),
      stock: p.stock,
      minimo: p.stockMinimo,
      categoria: p.categoria,
      codigo: p.codigoBarras,
      costo: p.costoCompra == null ? undefined : Number(p.costoCompra),
      imagen: p.imagen,
    };
  }
  private mapUsuario(u: ApiUsuario): Usuario {
    return {
      id: String(u.idUsuario),
      nombre: `${u.nombre} ${u.apellidos}`.trim(),
      cargo: u.rol,
      activo: u.status.toLowerCase() === 'activo',
    };
  }
  private mapCompra(v: ApiCompra): Compra {
    const d = new Date(v.fecha);
    return {
      id: `C-${String(v.idCompra).padStart(5, '0')}`,
      fecha: d.toLocaleDateString('es-MX'),
      hora: d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
      monto: Number(v.total),
      pago: v.metodoTransaccion,
    };
  }
  private mensaje(e: unknown): string {
    const err = e as { error?: { error?: string }; message?: string };
    return err.error?.error || err.message || 'No fue posible conectar con el servidor';
  }
  private setPerfil(u: ApiUsuario | null): void {
    if (!u) return;
    this.perfil.set({
      id: String(u.idUsuario),
      usuario: u.usuario,
      nombre: `${u.nombre} ${u.apellidos}`.trim(),
      cargo: u.rol,
      correo: u.correo ?? '',
      telefono: u.telefono ?? '',
      desde: u.desde ?? '',
    });
  }
  private guardarCarrito(): void {
    try {
      localStorage.setItem(CARRITO_KEY, JSON.stringify(this.carrito()));
    } catch {}
  }

  agregarAlCarrito(id: number, cantidad: number): number {
    const p = this.productos().find((x) => x.id === id);
    if (!p || p.stock <= 0) return 0;
    const actual = this.carrito().find((i) => i.id === id)?.cantidad ?? 0;
    const nuevo = Math.min(actual + cantidad, p.stock);
    if (nuevo === actual) return 0;
    this.carrito.update((c) =>
      actual === 0
        ? [...c, { id, cantidad: nuevo }]
        : c.map((i) => (i.id === id ? { ...i, cantidad: nuevo } : i)),
    );
    this.guardarCarrito();
    return nuevo - actual;
  }
  cambiarCantidad(id: number, delta: number): void {
    const p = this.productos().find((x) => x.id === id);
    if (!p || p.stock <= 0) return;
    this.carrito.update((c) =>
      c.map((i) =>
        i.id === id ? { ...i, cantidad: Math.min(p.stock, Math.max(1, i.cantidad + delta)) } : i,
      ),
    );
    this.guardarCarrito();
  }
  quitarDelCarrito(id: number): void {
    this.carrito.update((c) => c.filter((i) => i.id !== id));
    this.guardarCarrito();
  }
  vaciarCarrito(): void {
    this.carrito.set([]);
    this.guardarCarrito();
  }

  async finalizarVenta(pago: MetodoPago, recibido: number | null): Promise<number> {
    const lineas = this.lineas();
    if (!lineas.length) throw new Error('El carrito está vacío');
    const total = this.total();
    await this.api.post('/ventas', {
      metodoTransaccion: pago,
      efectivoRecibido: pago === 'Efectivo' ? recibido : null,
      detalles: lineas.map((l) => ({ idProducto: l.id, cantidad: l.cantidad })),
    });
    this.vaciarCarrito();
    this.loaded = false;
    await this.cargar();
    return total;
  }

  async agregarProducto(nuevo: Omit<Producto, 'id'>): Promise<void> {
    const categoria = this.categorias().find((c) => c.nombre === nuevo.categoria);
    if (!categoria) throw new Error('La categoría seleccionada ya no existe');
    await this.api.post('/productos', {
      nombre: nuevo.nombre,
      codigoBarras: nuevo.codigo || null,
      imagen: nuevo.imagen ?? null,
      precio: nuevo.precio,
      costoCompra: nuevo.costo ?? null,
      stock: nuevo.stock,
      stockMinimo: nuevo.minimo,
      idCategoria: categoria.id,
    });
    this.loaded = false;
    await this.cargar();
  }
  async agregarStock(
    id: number,
    cantidad: number,
    costo: number | null,
    proveedorNombre: string,
  ): Promise<void> {
    const p = this.productos().find((x) => x.id === id);
    if (!p) throw new Error('Producto no encontrado');
    const proveedor = this.proveedores().find((x) => x.nombre === proveedorNombre);
    await this.api.post('/compras', {
      idProveedor: proveedor?.idProveedor ?? null,
      detalles: [{ idProducto: id, cantidad, costoUnitario: costo ?? p.costo ?? 0 }],
    });
    this.loaded = false;
    await this.cargar();
  }
  async alternarUsuario(id: string): Promise<Usuario | undefined> {
    const actual = this.usuarios().find((u) => u.id === id);
    if (!actual) return;
    const res = await this.api.patch<ApiUsuario>(`/usuarios/${id}`, {
      status: actual.activo ? 'suspendido' : 'activo',
    });
    const nuevo = this.mapUsuario(res);
    this.usuarios.update((us) => us.map((u) => (u.id === id ? nuevo : u)));
    return nuevo;
  }
  async editarUsuario(id: string, nombreCompleto: string): Promise<Usuario | undefined> {
    const [nombre, ...apellidos] = nombreCompleto.trim().split(/\s+/);
    if (!nombre || !apellidos.length) throw new Error('Escribe nombre y apellidos');
    const res = await this.api.patch<ApiUsuario>(`/usuarios/${id}`, {
      nombre,
      apellidos: apellidos.join(' '),
    });
    const actualizado = this.mapUsuario(res);
    this.usuarios.update((us) => us.map((u) => (u.id === id ? actualizado : u)));
    return actualizado;
  }
  async actualizarPerfil(
    cambios: Pick<PerfilUsuario, 'nombre' | 'correo' | 'telefono'>,
  ): Promise<void> {
    const u = this.auth.usuario();
    if (!u) throw new Error('Sesión cerrada');
    const [nombre, ...apellidos] = cambios.nombre.trim().split(/\s+/);
    if (!apellidos.length) throw new Error('Escribe nombre y apellidos');
    const res = await this.api.patch<ApiUsuario>(`/usuarios/${u.idUsuario}`, {
      nombre,
      apellidos: apellidos.join(' '),
      correo: cambios.correo,
      telefono: cambios.telefono,
    });
    this.auth.usuario.set(res);
    this.setPerfil(res);
    this.usuarios.update((us) =>
      us.map((x) => (x.id === String(res.idUsuario) ? this.mapUsuario(res) : x)),
    );
  }
}
