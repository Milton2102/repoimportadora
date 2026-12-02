import { GATEWAY_BASE_URL } from "./productosApi";

export interface SesionUsuario {
  token: string;
  id_usuario: number;
  nombre: string;
  correo: string;
}

export interface NuevoUsuario {
  nombre: string;
  apellido: string;
  correo: string;
  contrasena: string;
}

/**
 * Inicia sesión contra importadorausuarios (vía el apigateway).
 * Retorna la sesión (con el JWT) si las credenciales son correctas,
 * o null si son inválidas.
 */
export async function login(
  correo: string,
  contrasena: string
): Promise<SesionUsuario | null> {
  const response = await fetch(`${GATEWAY_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ correo, contrasena }),
  });

  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  return { ...data, correo } as SesionUsuario;
}

/**
 * Registra un nuevo usuario. Retorna { exito: true } si se creó,
 * o { exito: false, mensaje } si el correo ya existía u ocurrió un error.
 */
export async function registro(
  usuario: NuevoUsuario
): Promise<{ exito: boolean; mensaje?: string }> {
  const response = await fetch(`${GATEWAY_BASE_URL}/api/auth/registro`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(usuario),
  });

  const data = await response.json();

  if (!response.ok) {
    return { exito: false, mensaje: data.error ?? "No fue posible registrar la cuenta." };
  }
  return { exito: true };
}
