import { iUsuarioSerializado, RolUsuario } from "../interfaces/iUsuario.js";
import { mUsuario } from "./mUsuario.js";

export class mCajero extends mUsuario {
  protected _cajaAsignada: string;

  constructor({
    id,
    nombre,
    usuario,
    pin,
    activo = true,
    cajaAsignada = "Caja 1",
  }: {
    id: string;
    nombre: string;
    usuario: string;
    pin: string;
    activo?: boolean;
    cajaAsignada?: string;
  }) {
    super({ id, nombre, usuario, pin, activo });
    this._cajaAsignada = cajaAsignada.trim() || "Caja 1";
  }

  set cajaAsignada(valor: string) {
    this._cajaAsignada = valor.trim() || "Caja 1";
  }

  get cajaAsignada(): string {
    return this._cajaAsignada;
  }

  rol(): RolUsuario {
    return "cajero";
  }

  etiquetaRol(): string {
    return "Cajero";
  }

  detalleAsignacion(): string {
    return `Asignado a ${this._cajaAsignada}`;
  }

  puedeGestionarProductos(): boolean {
    return false;
  }

  puedeVerCostosYGanancias(): boolean {
    return false;
  }

  puedeRegistrarCompras(): boolean {
    return false;
  }

  puedeGestionarRespaldos(): boolean {
    return false;
  }

  puedeBorrarHistorial(): boolean {
    return false;
  }

  puedeGestionarUsuarios(): boolean {
    return false;
  }

  toJSON(): iUsuarioSerializado {
    return {
      id: this._id,
      nombre: this._nombre,
      usuario: this._usuario,
      pin: this._pin,
      rol: this.rol(),
      activo: this._activo,
      cajaAsignada: this._cajaAsignada,
    };
  }
}