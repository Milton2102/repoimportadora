import { Producto } from "./tipos";

export const GATEWAY_BASE_URL =
  process.env.NEXT_PUBLIC_GATEWAY_URL || "http://localhost:9090";
export const API_BASE_URL = `${GATEWAY_BASE_URL}/products`;

export async function obtenerProductos(
  fetchImpl: typeof fetch = fetch
): Promise<Producto[]> {
  const response = await fetchImpl(`${API_BASE_URL}`, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Error HTTP: ${response.status}`);
  }
  return (await response.json()) as Producto[];
}

export async function obtenerProductoPorId(
  id: string,
  fetchImpl: typeof fetch = fetch
): Promise<Producto | null> {
  try {
    const response = await fetchImpl(`${API_BASE_URL}/${id}`, {
      cache: "no-store",
    });
    if (!response.ok) {
      return null;
    }
    return (await response.json()) as Producto;
  } catch {
    return null;
  }
}
