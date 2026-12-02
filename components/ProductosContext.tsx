"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { Producto } from "../utils/tipos";
import { obtenerProductos } from "../utils/productosApi";

interface ProductosContextType {
  productos: Producto[];
  cargando: boolean;
  error: string | null;
  recargar: () => void;
  productoActual: (producto: Producto) => Producto;
}

const ProductosContext = createContext<ProductosContextType>({
  productos: [],
  cargando: true,
  error: null,
  recargar: () => {},
  productoActual: (producto) => producto,
});

export function ProductosProvider({ children }: { children: React.ReactNode }) {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargarProductos = useCallback(() => {
    setCargando(true);
    setError(null);
    obtenerProductos()
      .then((data) => {
        setProductos(data);
      })
      .catch((err) => {
        console.error("Error al cargar productos desde el API Gateway:", err);
        setProductos([]);
        setError(
          err instanceof Error
            ? err.message
            : "No se pudo conectar con el servicio de catálogo."
        );
      })
      .finally(() => setCargando(false));
  }, []);

  useEffect(() => {
    cargarProductos();
  }, [cargarProductos]);

  const productoActual = (producto: Producto) => {
    return productos.find((p) => p.id === producto.id) || producto;
  };

  return (
    <ProductosContext.Provider
      value={{ productos, cargando, error, recargar: cargarProductos, productoActual }}
    >
      {children}
    </ProductosContext.Provider>
  );
}

export function useProductos(): ProductosContextType {
  return useContext(ProductosContext);
}
