/**
 * Modelo único de Producto, alineado con la entidad Producto del
 * microservicio importadoracatalogo. Reemplaza los dos modelos
 * distintos que existían antes (datos/productos.ts vs productosApi.ts).
 */
export interface Producto {
  id: number;
  name: string;
  category: string;
  price: string;
  precioNumerico: number;
  stock?: number;
  stocked: boolean;
  oferta?: boolean;
  destacado?: boolean;
  image: string;
  description: string;
}
