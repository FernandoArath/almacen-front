# Sistema de ventas – Front en Angular

Front del sistema de ventas de tienda, hecho con **Angular 22** (componentes standalone, signals, rutas con carga perezosa y formularios reactivos), basado en el mockup.

## Pantallas

| Ruta         | Pantalla                                                                |
| ------------ | ----------------------------------------------------------------------- |
| `/login`     | Iniciar sesión                                                          |
| `/recuperar` | Recuperar contraseña (con estado "Revisa tu correo" y cuenta regresiva) |
| `/ventas`    | Catálogo de productos y agregar al carrito                              |
| `/carrito`   | Resumen de la venta, método de pago, cambio, finalizar                  |
| `/compras`   | Historial de compras con búsqueda y paginación                          |
| `/almacen`   | Inventario + modales "Agregar nuevo producto" y "Agregar stock"         |
| `/perfil`    | Perfil del usuario: datos personales, cambiar contraseña, cerrar sesión |
| `/usuarios`  | Personal de la tienda (suspender / reactivar)                           |
| `/ayuda`     | Centro de ayuda con preguntas frecuentes                                |

## Cómo correrlo

Necesitas **Node.js 20.19 o superior** (recomendado 22).

```bash
npm install
npm start
```

Abre http://localhost:4200. El inicio de sesión valida un usuario existente en la base de datos.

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

## Conexión con el backend

`npm start` envía `/api` a `http://localhost:8080/Almacen/api` mediante `proxy.conf.json`, que coincide con el contexto en que NetBeans tiene desplegado tu WAR en GlassFish. Si lo despliegas como aplicación raíz en Tomcat, cambia la regla `pathRewrite` de `proxy.conf.json` para que `/api` se reescriba a `/api`. El carrito se conserva en el navegador; los productos, usuarios, compras y ventas vienen de PostgreSQL.

En producción, `wrangler.jsonc` configura un Worker que reenvía `/api/*` a `https://almacen-7t46.onrender.com`. El navegador sigue llamando al mismo origen de Cloudflare, así que la cookie de sesión funciona sin depender de cookies de terceros. Si cambia el dominio del servicio en Render, actualiza `API_ORIGIN` en ese archivo.

En Render, el servicio `almacen` debe tener acceso a PostgreSQL mediante `DATABASE_URL` (o `DB_URL`, `DB_USER` y `DB_PASSWORD`). El backend ya permite el origen publicado de Cloudflare; configura `CORS_ORIGINS` solo si agregas otros dominios para el front. No publiques credenciales de base de datos en el repositorio.

La sesión se valida al entrar a las pantallas internas. Los endpoints de datos requieren iniciar sesión. El cambio de contraseña valida la actual. La recuperación por correo sigue deshabilitada hasta configurar un proveedor SMTP; el front ya no muestra un falso éxito.

Antes de arrancar, ejecuta una vez `db/migration/V1__contacto_perfil.sql` del backend en la base PostgreSQL. Debe estar creada previamente la estructura base de tablas de Almacén.

## Datos de ejemplo

Se reinician borrando los datos del sitio en el navegador (F12 → Application → Local Storage → Clear).
