"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth } from "./InicioSesion";
import { listarPedidos, confirmarPedido, PedidoApi } from "../utils/pedidosApi";

export interface ItemPedido {
  idProducto: string;
  nombre: string;
  imagen: string;
  precioUnitario: number;
  cantidad: number;
  subtotal: number;
}

export interface Pedido {
  id: string;
  correo: string;
  fecha: string;
  estado: string;
  total: number;
  direccion: string;
  comuna: string;
  metodoPago: string;
  observaciones: string;
  items: ItemPedido[];
}

export interface DatosEntrega {
  direccion: string;
  comuna: string;
  metodoPago: string;
  observaciones: string;
}

interface PedidosContextType {
  pedidos: Pedido[];
  cargando: boolean;
  registrarPedido: (datos: DatosEntrega) => Promise<Pedido | null>;
}

const PedidosContext = createContext<PedidosContextType | undefined>(undefined);

function mapearPedido(api: PedidoApi): Pedido {
  return { ...api, id: String(api.id) };
}

export function PedidosProvider({ children }: { children: React.ReactNode }) {
  const { usuarioActual } = useAuth();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [cargando, setCargando] = useState(true);

  const recargar = useCallback(async () => {
    if (!usuarioActual) {
      setPedidos([]);
      setCargando(false);
      return;
    }
    setCargando(true);
    try {
      const lista = await listarPedidos(usuarioActual.correo, usuarioActual.token);
      setPedidos(lista.map(mapearPedido));
    } catch {
      setPedidos([]);
    } finally {
      setCargando(false);
    }
  }, [usuarioActual]);

  useEffect(() => {
    recargar();
  }, [recargar]);

  const registrarPedido = async (datos: DatosEntrega) => {
    if (!usuarioActual) return null;
    const nuevo = await confirmarPedido(
      { correo: usuarioActual.correo, ...datos },
      usuarioActual.token
    );
    if (!nuevo) return null;
    await recargar();
    return mapearPedido(nuevo);
  };

  return (
    <PedidosContext.Provider value={{ pedidos, cargando, registrarPedido }}>
      {children}
    </PedidosContext.Provider>
  );
}

export const usePedidos = () => {
  const context = useContext(PedidosContext);
  if (!context) throw new Error("usePedidos debe usarse dentro de PedidosProvider");
  return context;
};
