import { GATEWAY_BASE_URL } from "./productosApi";

export interface ItemCarritoApi {
  id?: number;
  idProducto: string;
  nombre: string;
  imagen: string;
  precioUnitario: number;
  cantidad: number;
}

export interface CarritoApi {
  id: number;
  correo: string;
  items: ItemCarritoApi[];
}

export interface ItemPedidoApi extends ItemCarritoApi {
  subtotal: number;
}

export interface PedidoApi {
  id: number;
  correo: string;
  fecha: string;
  estado: string;
  total: number;
  direccion: string;
  comuna: string;
  metodoPago: string;
  observaciones: string;
  items: ItemPedidoApi[];
}

export interface DatosEntrega {
  correo: string;
  direccion: string;
  comuna: string;
  metodoPago: string;
  observaciones: string;
}

/** Arma el header Authorization a partir del JWT guardado al iniciar sesión. */
function authHeaders(token?: string): HeadersInit {
  const headers: HeadersInit = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

/** Extrae el mensaje de error JSON enviado por los microservicios (ej. stock insuficiente). */
async function extraerError(res: Response): Promise<string> {
  try {
    const data = await res.json();
    if (data && typeof data.error === "string") {
      return data.error;
    }
  } catch {
    // La respuesta no era JSON
  }
  return `Error HTTP: ${res.status}`;
}

export async function obtenerCarrito(
  correo: string,
  token?: string
): Promise<CarritoApi> {
  const res = await fetch(
    `${GATEWAY_BASE_URL}/api/v1/carrito?correo=${encodeURIComponent(correo)}`,
    { headers: authHeaders(token), cache: "no-store" }
  );
  if (!res.ok) throw new Error(await extraerError(res));
  return res.json();
}

export async function agregarItemCarrito(
  correo: string,
  item: ItemCarritoApi,
  token?: string
): Promise<CarritoApi> {
  const res = await fetch(
    `${GATEWAY_BASE_URL}/api/v1/carrito/items?correo=${encodeURIComponent(correo)}`,
    { method: "POST", headers: authHeaders(token), body: JSON.stringify(item) }
  );
  if (!res.ok) throw new Error(await extraerError(res));
  return res.json();
}

export async function actualizarCantidadCarrito(
  correo: string,
  idProducto: string,
  cantidad: number,
  token?: string
): Promise<CarritoApi> {
  const res = await fetch(
    `${GATEWAY_BASE_URL}/api/v1/carrito/items/${encodeURIComponent(idProducto)}?correo=${encodeURIComponent(correo)}&cantidad=${cantidad}`,
    { method: "PUT", headers: authHeaders(token) }
  );
  if (!res.ok) throw new Error(await extraerError(res));
  return res.json();
}

export async function quitarItemCarrito(
  correo: string,
  idProducto: string,
  token?: string
): Promise<CarritoApi> {
  const res = await fetch(
    `${GATEWAY_BASE_URL}/api/v1/carrito/items/${encodeURIComponent(idProducto)}?correo=${encodeURIComponent(correo)}`,
    { method: "DELETE", headers: authHeaders(token) }
  );
  if (!res.ok) throw new Error(await extraerError(res));
  return res.json();
}

export async function vaciarCarritoApi(
  correo: string,
  token?: string
): Promise<CarritoApi> {
  const res = await fetch(
    `${GATEWAY_BASE_URL}/api/v1/carrito?correo=${encodeURIComponent(correo)}`,
    { method: "DELETE", headers: authHeaders(token) }
  );
  if (!res.ok) throw new Error(await extraerError(res));
  return res.json();
}

export async function listarPedidos(
  correo: string,
  token?: string
): Promise<PedidoApi[]> {
  const res = await fetch(
    `${GATEWAY_BASE_URL}/api/v1/pedidos?correo=${encodeURIComponent(correo)}`,
    { headers: authHeaders(token), cache: "no-store" }
  );
  if (!res.ok) throw new Error(await extraerError(res));
  return res.json();
}

export async function confirmarPedido(
  datos: DatosEntrega,
  token?: string
): Promise<PedidoApi | null> {
  const res = await fetch(`${GATEWAY_BASE_URL}/api/v1/pedidos`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(datos),
  });
  if (!res.ok) {
    throw new Error(await extraerError(res));
  }
  return res.json();
}
