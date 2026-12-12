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

export interface iDatosConfigInicial {
  nombre: string;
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
  mostrarConfiguracionInicial(): void;
  ocultarLogin(): void;
  mostrarErrorLogin(mensaje: string): void;
  limpiarErrorLogin(): void;
  limpiarFormularioLogin(): void;
  mostrarErrorSetup(mensaje: string): void;
  limpiarErrorSetup(): void;
  limpiarFormularioSetup(): void;

  actualizarBarraSesion(usuario: mUsuario | null): void;
  renderizarUsuarios(usuarios: mUsuario[], usuarioActual: mUsuario): void;
  limpiarFormularioUsuario(): void;
  mostrarErrorUsuario(mensaje: string): void;
  limpiarErrorUsuario(): void;
  limpiarFormularioCambioPin(): void;
  mostrarErrorCambioPin(mensaje: string): void;
  limpiarErrorCambioPin(): void;

  onLogin(callback: (credenciales: iCredencialesLogin) => void): void;
  onConfigurarAdminInicial(
    callback: (datos: iDatosConfigInicial) => void
  ): void;
  onLogout(callback: () => void): void;
  onCrearUsuario(callback: (datos: iDatosNuevoUsuario) => void): void;
  onCambiarMiPin(
    callback: (pinActual: string, pinNuevo: string) => void
  ): void;
  onSolicitarEliminarUsuario(callback: (id: string) => void): void;
}