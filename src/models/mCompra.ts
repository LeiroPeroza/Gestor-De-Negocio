import {
  iItemCarrito,
  iTransaccionSerializada,
  TipoTransaccion,
} from "../interfaces/iTransaccion.js";
import { mProducto } from "./mProducto.js";
import { mTransaccion } from "./mTransaccion.js";

export class mCompra extends mTransaccion {
  protected _proveedor: string;

  constructor({
    ticket,
    fecha,
    contraparte,
    usuario,
    subtotalUSD,
    ivaUSD,
    totalUSD,
    detalle,
  }: {
    ticket: string;
    fecha: string;
    contraparte: string;
    usuario: string;
    subtotalUSD: number;
    ivaUSD: number;
    totalUSD: number;
    detalle: string[];
  }) {
    super({
      ticket,
      fecha,
      contraparte: contraparte || "Proveedor General",
      usuario,
      subtotalUSD,
      ivaUSD,
      totalUSD,
      gananciaUSD: 0,
      detalle,
    });
    this._proveedor = this._contraparte;
  }

  get proveedor(): string {
    return this._proveedor;
  }

  tipo(): TipoTransaccion {
    return "compra";
  }

  etiquetaTipo(): string {
    return "COMPRA";
  }

  impactoVentasUSD(): number {
    return 0;
  }

  impactoComprasUSD(): number {
    return this._totalUSD;
  }

  impactoGananciaUSD(): number {
    return 0;
  }

  aplicarAlInventario(
    items: iItemCarrito[],
    buscarProducto: (codigo: string) => mProducto | undefined
  ): void {
    for (const item of items) {
      const producto = buscarProducto(item.codigo);
      if (producto) {
        producto.aumentarStock(item.cantidad);
      }
    }
  }

  toJSON(): iTransaccionSerializada {
    return {
      ticket: this._ticket,
      fecha: this._fecha,
      contraparte: this._proveedor,
      usuario: this._usuario,
      tipo: this.tipo(),
      subtotalUSD: this._subtotalUSD,
      ivaUSD: this._ivaUSD,
      gananciaUSD: 0,
      totalVentasUSD: 0,
      totalComprasUSD: this._totalUSD,
      totalMovimientoUSD: this._totalUSD,
      detalle: this._detalle,
    };
  }
}