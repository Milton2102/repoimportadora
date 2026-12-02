"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../../components/InicioSesion";
import { usePedidos } from "../../components/PedidosContext";

export default function PedidosPage() {
  const router = useRouter();
  const { usuarioActual, cargando } = useAuth();
  const { pedidos, cargando: cargandoPedidos } = usePedidos();

  useEffect(() => {
    if (!cargando && !usuarioActual) {
      router.push("/login");
    }
  }, [usuarioActual, cargando, router]);

  if (cargando || cargandoPedidos || !usuarioActual) {
    return (
      <div className="text-center py-5">
        <p className="text-secondary">Cargando tus pedidos...</p>
      </div>
    );
  }

  // PedidosContext ya trae solo los pedidos del usuario autenticado,
  // ordenados del más reciente al más antiguo (ver PedidoRepository).
  const misPedidos = pedidos;

  if (misPedidos.length === 0) {
    return (
      <div className="py-5 text-center">
        <p className="display-1 mb-3">📦</p>
        <h1 className="h3 fw-bold text-azul mb-2">Aún no tienes pedidos</h1>
        <p className="text-secondary mb-4">
          Cuando realices una compra, aparecerá aquí en tu historial.
        </p>
        <Link
          href="/productos"
          className="btn boton px-4 py-2"
        >
          Ver catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="py-2">
      <h1 className="h2 fw-bold text-azul mb-4">
        Mis pedidos
        <span className="badge bg-primary ms-2 fs-6">{misPedidos.length}</span>
      </h1>

      {misPedidos.map((pedido) => (
        <div
          key={pedido.id}
          className="card shadow-sm border-0 bg-white mb-4"
        >
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
              <div>
                <h2 className="h5 fw-bold text-azul mb-0">
                  Pedido #{pedido.id}
                </h2>
                <p className="text-secondary small mb-0">
                  {new Date(pedido.fecha).toLocaleString("es-CL")}
                </p>
              </div>
              <span className="badge bg-success fs-6">{pedido.estado}</span>
            </div>

            {pedido.items.map((item) => (
              <div
                key={item.idProducto}
                className="d-flex align-items-center gap-3 py-2 border-bottom"
              >
                <img
                  src={item.imagen}
                  alt={item.nombre}
                  style={{ width: "50px", height: "50px", objectFit: "contain" }}
                  className="rounded bg-white border"
                />
                <div className="flex-grow-1">
                  <p className="fw-bold mb-0 small text-azul">{item.nombre}</p>
                  <p className="text-secondary mb-0 small">
                    {item.cantidad} x ${item.precioUnitario.toLocaleString("es-CL")}
                  </p>
                </div>
                <p className="fw-bold mb-0 text-nowrap small">
                  ${item.subtotal.toLocaleString("es-CL")}
                </p>
              </div>
            ))}

            <div className="d-flex justify-content-between align-items-end flex-wrap gap-2 mt-3">
              <div className="small text-secondary">
                <p className="mb-0">
                  Entrega: {pedido.direccion}, {pedido.comuna}
                </p>
                <p className="mb-0">
                  Pago: {pedido.metodoPago === "debito" ? "Tarjeta de Débito" : "Tarjeta de Crédito"}
                </p>
                {pedido.observaciones && (
                  <p className="mb-0">Observaciones: {pedido.observaciones}</p>
                )}
              </div>
              <p className="fs-5 fw-bold text-azul mb-0">
                Total: ${pedido.total.toLocaleString("es-CL")}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
