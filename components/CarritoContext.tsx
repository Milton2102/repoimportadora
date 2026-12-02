"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { Producto } from "../utils/tipos";
import { useAuth } from "./InicioSesion";
import {
  obtenerCarrito,
  agregarItemCarrito,
  actualizarCantidadCarrito,
  quitarItemCarrito,
  vaciarCarritoApi,
  CarritoApi,
} from "../utils/pedidosApi";

export interface ItemCarrito {
  producto: Producto;
  cantidad: number;
}

interface CarritoContextType {
  carrito: ItemCarrito[];
  cargando: boolean;
  agregarAlCarrito: (producto: Producto, cantidad: number) => Promise<void>;
  quitarDelCarrito: (id: string) => Promise<void>;
  actualizarCantidad: (id: string, cantidad: number) => Promise<void>;
  vaciarCarrito: () => Promise<void>;
  recargarCarrito: () => Promise<void>;
  totalUnidades: number;
  totalPrecio: number;
}

const CarritoContext = createContext<CarritoContextType>(null!);

/** Convierte la respuesta del microservicio (ItemCarritoApi) a ItemCarrito del frontend. */
function mapearCarrito(api: CarritoApi): ItemCarrito[] {
  return api.items.map((i) => ({
    cantidad: i.cantidad,
    producto: {
      id: Number(i.idProducto),
      name: i.nombre,
      image: i.imagen,
      precioNumerico: i.precioUnitario,
      price: `$${i.precioUnitario.toLocaleString("es-CL")}`,
      category: "",
      stocked: true,
      description: "",
    },
  }));
}

export function CarritoProvider({ children }: { children: React.ReactNode }) {
  const { usuarioActual } = useAuth();
  const correo = usuarioActual?.correo;
  const token = usuarioActual?.token;

  const [carrito, setCarrito] = useState<ItemCarrito[]>([]);
  const [cargando, setCargando] = useState(true);

  const recargar = useCallback(async () => {
    if (!correo || !token) {
      setCarrito([]);
      setCargando(false);
      return;
    }
    setCargando(true);
    try {
      const api = await obtenerCarrito(correo, token);
      setCarrito(mapearCarrito(api));
    } catch {
      setCarrito([]);
    } finally {
      setCargando(false);
    }
  }, [correo, token]);

  useEffect(() => {
    recargar();
  }, [recargar]);

  const agregarAlCarrito = async (producto: Producto, cantidad: number) => {
    if (!producto.stocked) return;
    if (!correo || !token) {
      throw new Error("Debes iniciar sesión para agregar productos al carrito.");
    }
    const api = await agregarItemCarrito(
      correo,
      {
        idProducto: String(producto.id),
        nombre: producto.name,
        imagen: producto.image,
        precioUnitario: producto.precioNumerico,
        cantidad,
      },
      token
    );
    setCarrito(mapearCarrito(api));
  };

  const quitarDelCarrito = async (id: string) => {
    if (!correo || !token) return;
    const api = await quitarItemCarrito(correo, id, token);
    setCarrito(mapearCarrito(api));
  };

  const actualizarCantidad = async (id: string, cantidad: number) => {
    if (cantidad < 1 || !correo || !token) return;
    const api = await actualizarCantidadCarrito(correo, id, cantidad, token);
    setCarrito(mapearCarrito(api));
  };

  const vaciarCarrito = async () => {
    if (!correo || !token) {
      setCarrito([]);
      return;
    }
    const api = await vaciarCarritoApi(correo, token);
    setCarrito(mapearCarrito(api));
  };

  const totalUnidades = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  const totalPrecio = carrito.reduce(
    (acc, item) => acc + item.producto.precioNumerico * item.cantidad,
    0
  );

  return (
    <CarritoContext.Provider
      value={{
        carrito,
        cargando,
        agregarAlCarrito,
        quitarDelCarrito,
        actualizarCantidad,
        vaciarCarrito,
        recargarCarrito: recargar,
        totalUnidades,
        totalPrecio,
      }}
    >
      {children}
    </CarritoContext.Provider>
  );
}

export function useCarrito(): CarritoContextType {
  return useContext(CarritoContext);
}
