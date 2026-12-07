import {
  iItemCarrito,
  iTransaccionSerializada,
  TipoTransaccion,
} from "../interfaces/iTransaccion.js";
import { mProducto } from "./mProducto.js";
import { mTransaccion } from "./mTransaccion.js";

export class mVenta extends mTransaccion {
  protected _cliente: string;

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
    super({
      ticket,
      fecha,
      contraparte: contraparte || "Mostrador",
      usuario,
      subtotalUSD,
      ivaUSD,
      totalUSD,
      gananciaUSD,
      detalle,
    });
    this._cliente = this._contraparte;
  }

  get cliente(): string {
    return this._cliente;
  }

  tipo(): TipoTransaccion {
    return "venta";
  }

  etiquetaTipo(): string {
    return "VENTA";
  }

  impactoVentasUSD(): number {
    return this._totalUSD;
  }

  impactoComprasUSD(): number {
    return 0;
  }

  impactoGananciaUSD(): number {
    return this._gananciaUSD;
  }

  aplicarAlInventario(
    items: iItemCarrito[],
    buscarProducto: (codigo: string) => mProducto | undefined
  ): void {
    for (const item of items) {
      const producto = buscarProducto(item.codigo);
      if (producto) {
        producto.descontarStock(item.cantidad);
      }
    }
  }

  toJSON(): iTransaccionSerializada {
    return {
      ticket: this._ticket,
      fecha: this._fecha,
      contraparte: this._cliente,
      usuario: this._usuario,
      tipo: this.tipo(),
      subtotalUSD: this._subtotalUSD,
      ivaUSD: this._ivaUSD,
      gananciaUSD: this._gananciaUSD,
      totalVentasUSD: this._totalUSD,
      totalComprasUSD: 0,
      totalMovimientoUSD: this._totalUSD,
      detalle: this._detalle,
    };
  }
}