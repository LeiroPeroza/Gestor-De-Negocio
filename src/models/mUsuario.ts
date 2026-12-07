import { iUsuarioSerializado, RolUsuario } from "../interfaces/iUsuario.js";

export abstract class mUsuario {
  protected _id: string;
  protected _nombre: string;
  protected _usuario: string;
  protected _pin: string;
  protected _activo: boolean;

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
    this._id = id.trim();
    this._nombre = nombre.trim();
    this._usuario = usuario.trim().toLowerCase();
    this._pin = pin.trim();
    this._activo = Boolean(activo);
  }

  get id(): string {
    return this._id;
  }

  set nombre(valor: string) {
    this._nombre = valor.trim();
  }

  get nombre(): string {
    return this._nombre;
  }

  set usuario(valor: string) {
    this._usuario = valor.trim().toLowerCase();
  }

  get usuario(): string {
    return this._usuario;
  }

  set pin(valor: string) {
    this._pin = valor.trim();
  }

  get pin(): string {
    return this._pin;
  }

  set activo(valor: boolean) {
    this._activo = Boolean(valor);
  }

  get activo(): boolean {
    return this._activo;
  }

  validarPin(pinIngresado: string): boolean {
    return this._activo && this._pin === pinIngresado.trim();
  }

  // Permisos polimórficos obligatorios para las subclases
  abstract rol(): RolUsuario;
  abstract etiquetaRol(): string;
  abstract detalleAsignacion(): string;
  abstract puedeGestionarProductos(): boolean;
  abstract puedeVerCostosYGanancias(): boolean;
  abstract puedeRegistrarCompras(): boolean;
  abstract puedeGestionarRespaldos(): boolean;
  abstract puedeBorrarHistorial(): boolean;
  abstract puedeGestionarUsuarios(): boolean;
  abstract toJSON(): iUsuarioSerializado;
}