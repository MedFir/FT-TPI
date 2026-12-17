<<<<<<< HEAD
# KekeYa
Frontend del TPI del colegio CTPOBA por Ezequiel Suarez con Thiago Aguero
=======
# KeKeYa — Frontend (TPI)

Aplicación web frontend de **KeKeYa**, plataforma de delivery y gestión de pedidos desarrollada para el TPI del colegio CTPOBA por **Ezequiel Suarez** y **Thiago Aguero**.

---

## Tabla de contenidos

- [Stack tecnológico](#stack-tecnológico)
- [Requisitos e inicio rápido](#requisitos-e-inicio-rápido)
- [Conexión con la API y almacenamiento local](#conexión-con-la-api-y-almacenamiento-local)
- [Rutas de la aplicación](#rutas-de-la-aplicación)
- [Funcionalidades por rol](#funcionalidades-por-rol)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Capa de servicios (`src/services`)](#capa-de-servicios-srcservices)
- [Convenciones de desarrollo](#convenciones-de-desarrollo)

---
## Stack tecnológico

- **UI:** React 19 + React DOM 19
- **Enrutamiento:** `wouter`
- **Peticiones HTTP:** `axios` (y `fetch` en el servicio de pedidos)
---

## Requisitos e inicio rápido

### Requisitos previos
- Node.js instalado
- Backend de KeKeYa (`SV-TPI`) corriendo en `http://localhost:3000`

### Instalación y scripts

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo (Vite)
npm run dev

# Verificar linting
npm run lint

# Compilar build de producción y previsualizarlo
npm run build
npm run preview
```

---

## Conexión con la API y almacenamiento local

La configuración central de conexión se encuentra en `src/services/api.js`:

- **`URL`:** `http://localhost:3000`
- **`API_URL`:** `http://localhost:3000/api`
- **`getUploadImageUrl(imagePath)`:** antepone `URL` a las rutas de imágenes provenientes del backend que comienzan con `/uploads/`.
- **`getAuthHeaders()`:** lee `token` desde `localStorage` y genera el header `Authorization: Bearer <token>`.

### Claves utilizadas en `localStorage`

| Clave | Uso |
|---|---|
| `token` | JWT devuelto al iniciar sesión |
| `usuario` | Datos JSON del usuario autenticado |
| `kekeya-carritos` | Carritos de compras locales agrupados por negocio |
| `ubicacion_seleccionada_id` | ID de la dirección de entrega seleccionada por el cliente |

---

## Rutas de la aplicación

El enrutamiento se define en `src/App.jsx` y en los `Body.jsx` de cada módulo mediante `wouter`:

### Rutas públicas y redirección inicial
- `/` — Redirige según la sesión y `rol_id` del usuario (`/administrador`, `/vendedor`, `/empleado`, `/cliente/inicio`), o a `/iniciar-sesion` si no hay sesión.
- `/iniciar-sesion` — Inicio de sesión (`IniciarSesion`).
- `/registro` — Registro de clientes (`rol_id = 4`).
- `/registro-miembros-comerciales` — Registro de vendedores (`rol_id = 2`) y empleados (`rol_id = 3`).

### Cliente (`/cliente/*`)
Diseño orientado a pantalla móvil con barra superior (`Header`), buscador (`Buscador`) y navegación inferior (`Navbar`):
- `/cliente/inicio` — Pantalla principal (`Home`)
- `/cliente/exploracion` — Búsqueda y filtrado de negocios y productos (`Exploracion`)
- `/cliente/negocio/:id` — Perfil y catálogo de un negocio (`Negocio`)
- `/cliente/producto/:id` — Detalle de producto y reseñas (`Producto`)
- `/cliente/carrito` — Carritos activos por negocio (`Carrito`)
- `/cliente/carrito/:id/envio` — Selección de dirección de entrega (`ProcesoEnvio`)
- `/cliente/carrito/:id/pago` — Selección de método de pago y confirmación (`ProcesoPago`)
- `/cliente/pedidos` — Historial y seguimiento de pedidos (`HistorialPedidos`)
- `/cliente/perfil` — Perfil, direcciones y métodos de pago (`Perfil`)

### Vendedor (`/vendedor/*` — ruta protegida)
- `/vendedor/negocios` — Listado de negocios propios (`AdministrarNegocios`)
- `/vendedor/negocios/nuevo` — Alta de negocio con ubicación, horarios e imagen (`FormNegocio`)
- `/vendedor/negocios/:id/editar` — Edición de negocio, horarios y ubicación (`FormNegocio`)
- `/vendedor/empleados` — Gestión de empleados y envío de solicitudes (`AdministrarEmpleados`)
- `/vendedor/perfil` — Edición de perfil (`Perfil` compartido)

### Empleado (`/empleado/*` — ruta protegida)
- `/empleado/negocios` — Negocios en los que participa (`Negocios`)
- `/empleado/notificaciones` — Solicitudes laborales pendientes y gestionadas (`Notificaciones`)
- `/empleado/perfil` — Edición de perfil (`Perfil` compartido)

### Panel de Negocio (`/negocio/:id/*` — ruta protegida para Vendedor / Empleado)
- `/negocio/:id/pedidos` — Gestión de pedidos activos (`AdministrarPedidos`)
- `/negocio/:id/historial-pedidos` — Historial paginado y filtrado de pedidos (`HistorialPedidos`)
- `/negocio/:id/productos` — Alta, edición, disponibilidad y baja de productos (`AdministrarProductos`)

### Administrador (`/administrador/*` — ruta protegida)
- `/administrador/clientes` — Gestión y estado de clientes (`AdministrarClientes`)
- `/administrador/empleados` — Gestión y estado de empleados (`AdministrarEmpleados`)
- `/administrador/vendedores` — Gestión y estado de vendedores (`AdministrarVendedores`)
- `/administrador/categorias` — CRUD de categorías globales (`Categorias`)

---

## Funcionalidades por rol

- **Cliente (`rol_id = 4`):** exploración de comercios y productos con filtros (categoría, precio, estado abierto/cerrado, ordenamiento), gestión multi-carrito por negocio en `localStorage`, flujo de checkout (envío y pago en efectivo o tarjeta guardada), seguimiento e historial de pedidos, gestión de direcciones y tarjetas, y publicación de reseñas con imagen opcional.
- **Vendedor (`rol_id = 2`):** administración de sus comercios (alta, edición, horarios, ubicación y baja), gestión de empleados por negocio (invitaciones por email, seguimiento de solicitudes y desvinculación) y acceso operativo al panel de pedidos y productos de cada negocio.
- **Empleado (`rol_id = 3`):** recepción y respuesta (aceptar/rechazar) a solicitudes laborales enviadas por vendedores, y gestión de pedidos y productos dentro de los negocios donde fue aceptado.
- **Administrador (`rol_id = 1`):** supervisión, filtrado, activación/desactivación y baja lógica de clientes, empleados y vendedores, además de administración de categorías globales.

---

## Estructura del proyecto

```text
FT-TPI/
├── index.html
├── package.json
├── vite.config.js
├── eslint.config.js
├── AGENTS.md
├── public/                 # Íconos e imágenes estáticas por módulo
└── src/
    ├── App.jsx             # Router principal y protección de rutas por sesión/rol
    ├── main.jsx            # Punto de entrada React
    ├── components/         # Componentes reutilizables organizados por dominio
    │   ├── Navbar/
    │   ├── Negocio/
    │   ├── NotFound/
    │   ├── ResenasListador/
    │   ├── admin/
    │   ├── cliente/
    │   ├── empleado/
    │   ├── resena/
    │   └── vendedor/
    ├── pages/              # Vistas principales organizadas por rol/sección
    │   ├── IniciarSesion/
    │   ├── Registro/
    │   ├── RegistroMiembrosComerciales/
    │   ├── Negocio/
    │   ├── VistasCompartidas/
    │   ├── admin/
    │   ├── cliente/
    │   ├── empleado/
    │   └── vendedor/
    └── services/           # Consumo de la API REST y estado local
```

---

## Capa de servicios (`src/services`)

| Archivo | Responsabilidad |
|---|---|
| `api.js` | URL base (`URL`, `API_URL`), resolución de imágenes `/uploads/` y headers JWT |
| `authService.js` | Login, registro, cierre de sesión y lectura del usuario en `localStorage` |
| `usuarioService.js` | Obtención del perfil local y actualización del usuario autenticado (`PUT /api/usuarios`) |
| `usuariosService.js` | Listado, cambio de estado y eliminación (Admin) y gestión de empleados por negocio (Vendedor) |
| `solicitudesService.js` | Envío, consulta y respuesta de solicitudes de vinculación laboral |
| `categoriasService.js` | Listado paginado y CRUD de categorías |
| `negociosService.js` | Listado, detalle, CRUD de negocios, horarios, ubicaciones y cálculo local de horario abierto/cerrado |
| `productosService.js` | Búsqueda con filtros, detalle, filtrado por negocio y CRUD de productos |
| `pedidosService.js` | Creación de pedidos, consulta por ID, `mis-pedidos`, paginación, historial filtrado y actualización/rechazo |
| `resenasService.js` | Listado paginado de reseñas (con fallback de avatar) y publicación con imagen opcional |
| `direccionesService.js` | CRUD de ubicaciones del cliente y persistencia de dirección seleccionada |
| `tarjetasService.js` | Listado, creación y eliminación de tarjetas simuladas del cliente |
| `carritoService.js` | Gestión multi-carrito en `localStorage` (`kekeya-carritos`) y sincronización por eventos |

---

## Convenciones de desarrollo

Las pautas detalladas del repositorio se encuentran en `AGENTS.md`. Entre las principales:

- No agregar librerías externas adicionales fuera de `wouter` y `axios`.
- Mantener aislamiento estricto por componente en `PascalCase` (`ComponentName/ComponentName.jsx` y `ComponentName.css`).
- Implementar todos los formularios como componentes controlados con `useState` (utilizando `FormData` únicamente para envíos que incluyan archivos e imágenes, con vista previa mediante `URL.createObjectURL`).
- Mantener los estilos de `src/pages/cliente/` enfocados en vista móvil y seguir las restricciones CSS definidas en `AGENTS.md` (sin combinadores `>`, `+`, `~`, sin `:first-child`/`:last-child`/`:nth-child()`/`:not()`, ni `minmax()`/`clamp()`/`fr`).
>>>>>>> testing
