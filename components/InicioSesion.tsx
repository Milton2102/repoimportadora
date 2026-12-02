"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { login, registro, NuevoUsuario, SesionUsuario } from "../utils/usuariosApi";

export interface Usuario {
  nombre: string;
  correo: string;
  token: string;
}

interface AuthContextType {
  usuarioActual: Usuario | null;
  cargando: boolean;
  registrarUsuario: (u: NuevoUsuario) => Promise<{ exito: boolean; mensaje?: string }>;
  iniciarSesion: (correo: string, contrasena: string) => Promise<boolean>;
  cerrarSesion: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuarioActual, setUsuarioActual] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const sesionActiva = localStorage.getItem("sesion_usuario");
    if (sesionActiva) {
      setUsuarioActual(JSON.parse(sesionActiva));
    }
    setCargando(false);
  }, []);

  const registrarUsuario = async (nuevo: NuevoUsuario) => {
    return registro(nuevo);
  };

  const iniciarSesion = async (correo: string, contrasena: string) => {
    const sesion: SesionUsuario | null = await login(correo, contrasena);
    if (!sesion) {
      return false;
    }

    // Guardamos solo el JWT y datos básicos; nunca la contraseña.
    const usuario: Usuario = {
      nombre: sesion.nombre,
      correo: sesion.correo,
      token: sesion.token,
    };
    setUsuarioActual(usuario);
    localStorage.setItem("sesion_usuario", JSON.stringify(usuario));
    return true;
  };

  const cerrarSesion = () => {
    setUsuarioActual(null);
    localStorage.removeItem("sesion_usuario");
  };

  return (
    <AuthContext.Provider
      value={{
        usuarioActual,
        cargando,
        registrarUsuario,
        iniciarSesion,
        cerrarSesion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return context;
};
