import { iUsuarioSerializado, RolUsuario } from "../interfaces/iUsuario.js";
import { mUsuario } from "./mUsuario.js";

export class mAdmin extends mUsuario {
  constructor({
    id,
    nombre,
    usuario,
    pin,
    activo = true,
  }: {
    id: string;
    nombre: string;
    usuario: string;
    pin: string;
    activo?: boolean;
  }) {
    super({ id, nombre, usuario, pin, activo });
  }

  rol(): RolUsuario {
    return "admin";
  }

  etiquetaRol(): string {
    return "Administrador";
  }

  detalleAsignacion(): string {
    return "Acceso total al sistema";
  }

  puedeGestionarProductos(): boolean {
    return true;
  }

  puedeVerCostosYGanancias(): boolean {
    return true;
  }

  puedeRegistrarCompras(): boolean {
    return true;
  }

  puedeGestionarRespaldos(): boolean {
    return true;
  }

  puedeBorrarHistorial(): boolean {
    return true;
  }

  puedeGestionarUsuarios(): boolean {
    return true;
  }

  toJSON(): iUsuarioSerializado {
    return {
      id: this._id,
      nombre: this._nombre,
      usuario: this._usuario,
      pin: this._pin,
      rol: this.rol(),
      activo: this._activo,
    };
  }
}