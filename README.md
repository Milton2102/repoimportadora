# Importadora Larraín — Frontend

Aplicación web de tienda online de productos electrónicos importados bajo el modelo **"Yo lo importo por ti"**. Proyecto académico de **Desarrollo Fullstack II (DSY1104)** — Duoc UC.

## Integrantes

- Milton Espinoza
- Felipe Zapata
- Jeremi Macaya

## Tecnologías

- **Next.js 16** (App Router) y **React 19**
- **TypeScript 5**
- **Bootstrap 5** para diseño responsivo
- **Jasmine + Karma** (ChromeHeadless) para pruebas unitarias y cobertura

## Páginas y rutas

| Ruta | Acceso | Descripción |
| --- | --- | --- |
| `/` | Pública | Portada institucional con productos destacados, beneficios y llamado a registrarse |
| `/productos` | Pública | Catálogo completo de productos consumido desde el backend (muestra etiqueta **Agotado** si no hay stock) |
| `/productos/[id]` | Pública | Detalle del producto, stock exacto en unidades, selector de cantidad y botón de compra |
| `/carrito` | Requiere sesión | Carrito de compras persistente, control de stock y formulario de despacho/pago |
| `/pedidos` | Requiere sesión | Historial de pedidos confirmados del usuario autenticado |
| `/contacto` | Pública | Formulario de contacto con validación de nombre, correo y comentario |
| `/login` | Pública | Inicio de sesión mediante JWT |
| `/registro` | Pública | Registro de nuevos usuarios |
| `/nosotros` | Pública | Historia, propuesta de valor y objetivos de la empresa |

## Funcionamiento e integración con el Backend

El frontend se comunica exclusivamente con el **API Gateway** del backend (`http://localhost:9090` por defecto, configurable mediante la variable de entorno `NEXT_PUBLIC_GATEWAY_URL`):

- **Catálogo (`utils/productosApi.ts` + `ProductosContext.tsx`):** obtiene los productos y su stock real en tiempo real desde `GET /products` y `GET /products/{id}`. En el catálogo solo se marca con badge rojo **Agotado** cuando el stock es `0`; las unidades exactas se muestran dentro de la vista de detalle.
- **Autenticación JWT (`utils/usuariosApi.ts` + `InicioSesion.tsx`):** registra cuentas en `POST /api/auth/registro` e inicia sesión en `POST /api/auth/login`. Guarda solo el token JWT y datos básicos de sesión en `localStorage` (nunca la contraseña).
- **Carrito y Pedidos (`utils/pedidosApi.ts` + `CarritoContext.tsx` + `PedidosContext.tsx`):** todas las peticiones a `/api/v1/carrito/**` y `/api/v1/pedidos/**` envían el encabezado `Authorization: Bearer <token>`. El backend valida el stock en vivo al agregar/modificar cantidades y descuenta el inventario automáticamente al confirmar el pedido.
- **Validaciones (`utils/validaciones.ts`):** el formulario de contacto solo permite correos `@duoc.cl`, `@profesor.duoc.cl` y `@gmail.com`, y valida nombres, apellidos, contraseñas (4 a 10 caracteres) y RUN chileno (Módulo 11).

## Estructura del proyecto

```text
app/
  layout.tsx                diseño global y proveedores de contexto
  page.tsx                  página de inicio
  productos/page.tsx        catálogo completo
  productos/[id]/page.tsx   ficha de detalle del producto
  carrito/page.tsx          carrito de compras y checkout
  pedidos/page.tsx          historial de pedidos del usuario
  contacto/page.tsx         formulario de contacto
  login/page.tsx            inicio de sesión
  registro/page.tsx         registro de usuarios
  nosotros/page.tsx         información institucional
components/
  Navbar.tsx                barra de navegación responsiva, sesión y contador de carrito
  Footer.tsx                pie de página
  ItemProducto.tsx          tarjeta de producto en catálogo e inicio
  AgregarAlCarrito.tsx      disponibilidad de stock y selector de cantidad en detalle
  ProductosContext.tsx      estado del catálogo sincronizado con el API Gateway
  CarritoContext.tsx        estado del carrito conectado al microservicio de pedidos
  PedidosContext.tsx        estado y confirmación del historial de pedidos
  InicioSesion.tsx          contexto de autenticación JWT
  FormularioContacto.tsx    formulario validado de contacto
  FormularioLogin.tsx       formulario de inicio de sesión
  FormularioRegistro.tsx    formulario de registro de cuentas
utils/
  tipos.ts                  modelo compartido de Producto
  productosApi.ts           cliente HTTP para /products y URL base del Gateway
  usuariosApi.ts            cliente HTTP para /api/auth (login y registro)
  pedidosApi.ts             cliente HTTP autenticado para /api/v1/carrito y /api/v1/pedidos
  validaciones.ts           reglas de validación de formularios
public/imagenes/            imágenes optimizadas (.webp) de los productos
tests/                      pruebas unitarias con Jasmine/Karma y mocks
```

## Cómo ejecutar

### Requisitos previos

- **Node.js 20+** y **npm 10+**
- Backend de microservicios levantado con el **API Gateway** escuchando en `http://localhost:9090` (y MySQL en `localhost:3306`).

### Instalación y arranque

1. Instalar dependencias:

   ```bash
   npm install
   ```

2. *(Opcional)* Si el API Gateway corre en otra dirección o puerto, crea un archivo `.env.local`:

   ```env
   NEXT_PUBLIC_GATEWAY_URL=http://localhost:9090
   ```

3. Iniciar el servidor de desarrollo en `http://localhost:3000`:

   ```bash
   npm run dev
   ```

### Scripts disponibles

- `npm run dev` — inicia el servidor de desarrollo en `http://localhost:3000`
- `npm run build` — genera la compilación de producción
- `npm run start` — ejecuta la aplicación compilada
- `npm run lint` — analiza el código con ESLint
- `npm test` — ejecuta las pruebas unitarias con Karma + Jasmine en ChromeHeadless y genera el reporte de cobertura en `coverage/html/index.html`
