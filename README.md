# Sistema de ventas – Front en Angular

Front del sistema de ventas de tienda, hecho con **Angular 22** (componentes standalone, signals, rutas con carga perezosa y formularios reactivos), basado en el mockup.

## Pantallas

| Ruta | Pantalla |
|---|---|
| `/login` | Iniciar sesión |
| `/recuperar` | Recuperar contraseña (con estado "Revisa tu correo" y cuenta regresiva) |
| `/ventas` | Catálogo de productos y agregar al carrito |
| `/carrito` | Resumen de la venta, método de pago, cambio, finalizar |
| `/compras` | Historial de compras con búsqueda y paginación |
| `/almacen` | Inventario + modales "Agregar nuevo producto" y "Agregar stock" |
| `/perfil` | Perfil del usuario: datos personales, cambiar contraseña, cerrar sesión |
| `/usuarios` | Personal de la tienda (suspender / reactivar) |
| `/ayuda` | Centro de ayuda con preguntas frecuentes |

## Cómo correrlo

Necesitas **Node.js 20.19 o superior** (recomendado 22).

```bash
npm install
npm start
```

Abre http://localhost:4200. En el login escribe cualquier usuario y contraseña.

Para generar la versión de producción: `npm run build` (queda en `dist/tienda-front/browser`).

## Estructura

```
src/app/
├── app.ts / app.html / app.config.ts / app.routes.ts   ← arranque, configuración y rutas
├── core/
│   ├── data.service.ts    ← TODOS los datos de la app (aquí se conecta el backend)
│   ├── models.ts          ← interfaces: Producto, Usuario, Compra...
│   ├── shell.ts / .html   ← menú lateral + barra superior
│   ├── icon.ts            ← componente <app-icon name="cart" />
│   └── toast.service.ts   ← mensajes flotantes
└── pages/                 ← un componente por pantalla (login, ventas, carrito, ...)
src/styles.css             ← estilos globales (los del mockup)
```

## Cómo conectar el backend

Ahora los datos se guardan en `localStorage` para simular la base de datos. **Todo pasa por `core/data.service.ts`**, así que para conectar tu API solo cambias ese archivo (`provideHttpClient()` ya está activado en `app.config.ts`):

```ts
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
```

Busca los comentarios `TODO (backend)` en el código: marcan cada lugar donde hay que enviar o pedir datos (login, recuperar contraseña, finalizar venta, nuevo producto, agregar stock, suspender usuario, subir imagen, solicitar ayuda).

Si tu backend corre en otro puerto y el navegador bloquea las peticiones (CORS), habilita CORS en el backend o usa un proxy: `ng serve --proxy-config proxy.conf.json`.

## Datos de ejemplo

Se reinician borrando los datos del sitio en el navegador (F12 → Application → Local Storage → Clear).
