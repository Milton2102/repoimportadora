"use client";

import ItemProducto from "../../components/ItemProducto";
import { useProductos } from "../../components/ProductosContext";
import { API_BASE_URL } from "../../utils/productosApi";

export default function Productos() {
  const { productos, cargando, error, recargar } = useProductos();

  if (cargando) {
    return (
      <div className="text-center py-5">
        <p className="text-secondary">Cargando catálogo...</p>
      </div>
    );
  }

  return (
    <section className="py-2">
      <h1 className="h2 fw-bold text-azul mb-4">Catálogo de productos</h1>

      {error && (
        <div className="alert alert-warning" role="alert">
          <p className="fw-bold mb-1">
            No se pudo cargar el catálogo desde {API_BASE_URL}.
          </p>
          <p className="small mb-2">
            Detalle: {error}. Verifica que estén ejecutándose <strong>MySQL (3306)</strong>,{" "}
            <strong>importadoracatalogo (8084)</strong> y <strong>apigateway (9090)</strong>.
          </p>
          <button type="button" className="btn btn-sm btn-outline-dark" onClick={recargar}>
            Reintentar
          </button>
        </div>
      )}

      {!error && productos.length === 0 && (
        <div className="alert alert-info" role="status">
          No hay productos disponibles en el catálogo en este momento.
        </div>
      )}

      <div className="row row-cols-1 row-cols-md-3 g-4">
        {productos.map((producto) => (
          <ItemProducto key={producto.id} producto={producto} />
        ))}
      </div>
    </section>
  );
}
