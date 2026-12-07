import {
  iItemCarrito,
  iTransaccionSerializada,
  TipoTransaccion,
} from "../interfaces/iTransaccion.js";
import { mProducto } from "./mProducto.js";

export abstract class mTransaccion {
  protected _ticket: string;
  protected _fecha: string;
  protected _contraparte: string;
  protected _usuario: string;
  protected _subtotalUSD: number;
  protected _ivaUSD: number;
  protected _totalUSD: number;
  protected _gananciaUSD: number;
  protected _detalle: string[];

  constructor({
    ticket,
    fecha,
    contraparte,
    usuario,
    subtotalUSD,
    ivaUSD,
    totalUSD,
    gananciaUSD = 0,
    detalle,
  }: {
    ticket: string;
    fecha: string;
    contraparte: string;
    usuario: string;
    subtotalUSD: number;
    ivaUSD: number;
    totalUSD: number;
    gananciaUSD?: number;
    detalle: string[];
  }) {
    this._ticket = ticket.trim();
    this._fecha = fecha.trim();
    this._contraparte = contraparte.trim() || "Mostrador";
    this._usuario = usuario.trim() || "Operador";
    this._subtotalUSD = +subtotalUSD;
    this._ivaUSD = +ivaUSD;
    this._totalUSD = +totalUSD;
    this._gananciaUSD = +gananciaUSD;
    this._detalle = [...detalle];
  }

  get ticket(): string {
    return this._ticket;
  }

  get fecha(): string {
    return this._fecha;
  }

  get contraparte(): string {
    return this._contraparte;
  }

  get usuario(): string {
    return this._usuario;
  }

  get subtotalUSD(): number {
    return this._subtotalUSD;
  }

  get ivaUSD(): number {
    return this._ivaUSD;
  }

  get totalUSD(): number {
    return this._totalUSD;
  }

  get gananciaUSD(): number {
    return this._gananciaUSD;
  }

  get detalle(): string[] {
    return this._detalle;
  }

  abstract tipo(): TipoTransaccion;
  abstract etiquetaTipo(): string;
  abstract impactoVentasUSD(): number;
  abstract impactoComprasUSD(): number;
  abstract impactoGananciaUSD(): number;
  abstract aplicarAlInventario(
    items: iItemCarrito[],
    buscarProducto: (codigo: string) => mProducto | undefined
  ): void;
  abstract toJSON(): iTransaccionSerializada;
}