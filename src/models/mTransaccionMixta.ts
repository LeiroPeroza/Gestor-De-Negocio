import {
  iItemCarrito,
  iTransaccionSerializada,
  TipoTransaccion,
} from "../interfaces/iTransaccion.js";
import { mProducto } from "./mProducto.js";
import { mTransaccion } from "./mTransaccion.js";

export class mTransaccionMixta extends mTransaccion {
  protected _totalVentasUSD: number;
  protected _totalComprasUSD: number;

  constructor({
    ticket,
    fecha,
    contraparte,
    usuario,
    subtotalUSD,
    ivaUSD,
    totalUSD,
    gananciaUSD = 0,
    totalVentasUSD,
    totalComprasUSD,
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
    totalVentasUSD: number;
    totalComprasUSD: number;
    detalle: string[];
  }) {
    super({
      ticket,
      fecha,
      contraparte,
      usuario,
      subtotalUSD,
      ivaUSD,
      totalUSD,
      gananciaUSD,
      detalle,
    });
    this._totalVentasUSD = +totalVentasUSD;
    this._totalComprasUSD = +totalComprasUSD;
  }

  tipo(): TipoTransaccion {
    return "mixta";
  }

  etiquetaTipo(): string {
    return "MIXTA";
  }

  impactoVentasUSD(): number {
    return this._totalVentasUSD;
  }

  impactoComprasUSD(): number {
    return this._totalComprasUSD;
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
      if (!producto) continue;

      if (item.tipoOperacion === "venta") {
        producto.descontarStock(item.cantidad);
      } else {
        producto.aumentarStock(item.cantidad);
      }
    }
  }

  toJSON(): iTransaccionSerializada {
    return {
      ticket: this._ticket,
      fecha: this._fecha,
      contraparte: this._contraparte,
      usuario: this._usuario,
      tipo: this.tipo(),
      subtotalUSD: this._subtotalUSD,
      ivaUSD: this._ivaUSD,
      gananciaUSD: this._gananciaUSD,
      totalVentasUSD: this._totalVentasUSD,
      totalComprasUSD: this._totalComprasUSD,
      totalMovimientoUSD: this._totalUSD,
      detalle: this._detalle,
    };
  }
}