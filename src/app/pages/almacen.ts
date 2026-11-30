import { CurrencyPipe } from '@angular/common';
import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { DataService } from '../core/data.service';
import { Icon } from '../core/icon';
import { Producto, estadoProducto } from '../core/models';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-almacen',
  imports: [ReactiveFormsModule, CurrencyPipe, Icon],
  templateUrl: './almacen.html',
  host: { '(document:keydown.escape)': 'cerrarTodo()' },
})
export class Almacen {
  private readonly data = inject(DataService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly estado = estadoProducto;
  readonly categorias = computed(() => this.data.categorias().map((c) => c.nombre));
  readonly proveedores = computed(() => this.data.proveedores().map((p) => p.nombre));

  readonly busqueda = signal('');
  readonly totalProductos = computed(() => this.data.productos().length);
  readonly productos = computed(() => {
    const t = this.busqueda().trim().toLowerCase();
    return this.data
      .productos()
      .filter((p) => p.nombre.toLowerCase().includes(t) || p.categoria.toLowerCase().includes(t));
  });

  /* ---------- Modal: nuevo producto ---------- */
  readonly modalProducto = signal(false);
  readonly imagen = signal<string | null>(null);
  readonly formProducto = this.fb.group({
    nombre: ['', Validators.required],
    codigo: [''],
    categoria: ['', Validators.required],
    precio: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01)]),
    costo: this.fb.control<number | null>(null, Validators.min(0)),
    stockInicial: this.fb.control<number | null>(null, [Validators.required, Validators.min(0)]),
    minimo: this.fb.control<number | null>(5, [Validators.required, Validators.min(0)]),
  });
  private readonly nombreInput = viewChild<ElementRef<HTMLInputElement>>('nombreInput');

  /* ---------- Modal: agregar stock ---------- */
  readonly modalStock = signal(false);
  readonly productoStock = signal<Producto | null>(null);
  readonly formStock = this.fb.group({
    cantidad: this.fb.control<number | null>(1, [Validators.required, Validators.min(1)]),
    costoPieza: this.fb.control<number | null>(null, Validators.min(0)),
    proveedor: [''],
  });
  private readonly cantidadValor = toSignal(this.formStock.controls.cantidad.valueChanges, {
    initialValue: 1,
  });
  private readonly cantidadInput = viewChild<ElementRef<HTMLInputElement>>('cantidadInput');

  /** Cantidad válida para el cálculo "stock actual + cantidad = stock nuevo". */
  readonly cantidadCalc = computed(() => Math.max(0, Math.floor(this.cantidadValor() ?? 0)));
  readonly stockNuevo = computed(() => (this.productoStock()?.stock ?? 0) + this.cantidadCalc());

  /* ---------- Acciones ---------- */

  abrirNuevo(): void {
    this.formProducto.reset({
      nombre: '',
      codigo: '',
      categoria: '',
      precio: null,
      costo: null,
      stockInicial: null,
      minimo: 5,
    });
    this.limpiarImagen();
    this.modalProducto.set(true);
    setTimeout(() => this.nombreInput()?.nativeElement.focus());
  }

  alElegirImagen(ev: Event): void {
    const input = ev.target as HTMLInputElement;
    const archivo = input.files?.[0];
    if (!archivo) return;
    if (!/^image\/(png|jpeg)$/.test(archivo.type)) {
      this.toast.mostrar('Solo se permiten imágenes PNG o JPG');
      this.limpiarImagen(input);
      return;
    }
    if (archivo.size > 2 * 1024 * 1024) {
      this.toast.mostrar('La imagen supera los 2 MB');
      this.limpiarImagen(input);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => this.imagen.set(String(reader.result));
    reader.onerror = () => this.toast.mostrar('No se pudo leer la imagen');
    reader.readAsDataURL(archivo);
  }

  async guardarProducto(): Promise<void> {
    if (this.formProducto.invalid) {
      this.formProducto.markAllAsTouched();
      this.toast.mostrar('Completa los campos obligatorios');
      return;
    }
    const v = this.formProducto.getRawValue();
    try {
      await this.data.agregarProducto({
        nombre: v.nombre.trim(),
        codigo: v.codigo.trim(),
        categoria: v.categoria,
        precio: v.precio ?? 0,
        costo: v.costo ?? 0,
        stock: v.stockInicial ?? 0,
        minimo: v.minimo ?? 0,
        imagen: this.imagen() ?? undefined,
      });
      this.modalProducto.set(false);
      this.toast.mostrar('Producto guardado');
    } catch {
      this.toast.mostrar('No fue posible guardar el producto. Revisa la categoría y la conexión.');
    }
  }

  abrirStock(p: Producto): void {
    this.productoStock.set(p);
    this.formStock.reset({ cantidad: 1 });
    this.modalStock.set(true);
    setTimeout(() => this.cantidadInput()?.nativeElement.select());
  }

  async confirmarStock(): Promise<void> {
    const p = this.productoStock();
    if (!p || this.formStock.invalid) {
      this.formStock.markAllAsTouched();
      return;
    }
    const cantidad = this.cantidadCalc();
    try {
      await this.data.agregarStock(
        p.id,
        cantidad,
        this.formStock.controls.costoPieza.value,
        this.formStock.controls.proveedor.value,
      );
      this.modalStock.set(false);
      this.toast.mostrar(`Stock actualizado: ${p.nombre} (+${cantidad})`);
    } catch {
      this.toast.mostrar('No fue posible registrar la entrada de stock');
    }
  }

  cerrarTodo(): void {
    this.modalProducto.set(false);
    this.modalStock.set(false);
  }

  /** Cierra el modal si se hace clic en el fondo oscuro (no dentro de la ventana). */
  clicFondo(e: MouseEvent): void {
    if (e.target === e.currentTarget) this.cerrarTodo();
  }

  private limpiarImagen(input?: HTMLInputElement): void {
    this.imagen.set(null);
    if (input) input.value = '';
  }
}
