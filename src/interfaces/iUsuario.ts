import type { mUsuario } from "../models/mUsuario.js";

export type RolUsuario = "admin" | "cajero";

export interface iUsuarioSerializado {
  id: string;
  nombre: string;
  usuario: string;
  pin: string;
  rol: RolUsuario;
  activo: boolean;
  cajaAsignada?: string;
}

export interface iCredencialesLogin {
  usuario: string;
  pin: string;
}

export interface iDatosNuevoUsuario {
  nombre: string;
  usuario: string;
  pin: string;
  rol: RolUsuario;
  cajaAsignada: string;
}

export interface iUsuario {
  mostrarLogin(): void;
  ocultarLogin(): void;
  mostrarErrorLogin(mensaje: string): void;
  limpiarErrorLogin(): void;
  limpiarFormularioLogin(): void;

  actualizarBarraSesion(usuario: mUsuario | null): void;
  renderizarUsuarios(usuarios: mUsuario[], usuarioActual: mUsuario): void;
  limpiarFormularioUsuario(): void;
  mostrarErrorUsuario(mensaje: string): void;
  limpiarErrorUsuario(): void;

  onLogin(callback: (credenciales: iCredencialesLogin) => void): void;
  onLogout(callback: () => void): void;
  onCrearUsuario(callback: (datos: iDatosNuevoUsuario) => void): void;
  onSolicitarEliminarUsuario(callback: (id: string) => void): void;
}