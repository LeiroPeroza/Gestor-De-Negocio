import { iProductoSerializado, TipoProducto } from "../interfaces/iProducto.js";
import { TipoOperacion } from "../interfaces/iTransaccion.js";
import { mProducto } from "./mProducto.js";

export class mProductoUnidad extends mProducto {
  constructor({
    codigo,
    nombre,
    cantidad,
    precioCompraUSD,
    precioVentaUSD,
    esExentoIVA = false,
  }: {
    codigo: string;
    nombre: string;
    cantidad: number;
    precioCompraUSD: number;
    precioVentaUSD: number;
    esExentoIVA?: boolean;
  }) {
    super({
      codigo,
      nombre,
      cantidad: Math.trunc(+cantidad),
      precioCompraUSD,
      precioVentaUSD,
      esExentoIVA,
    });
  }

  tipo(): TipoProducto {
    return "unidad";
  }

  unidadMedida(): string {
    return "und";
  }

  stockMinimoAlerta(): number {
    return 5;
  }

  validarCantidad(cantidad: number, permitirCero: boolean = false): boolean {
    if (!Number.isInteger(cantidad)) return false;
    return permitirCero ? cantidad >= 0 : cantidad > 0;
  }

  calcSubtotalPorOperacionUSD(
    cantidadOperacion: number,
    tipoOperacion: TipoOperacion
  ): number {
    const precio =
      tipoOperacion === "compra" ? this._precioCompraUSD : this._precioVentaUSD;
    return +(precio * cantidadOperacion).toFixed(2);
  }

  formatearCantidad(cantidad: number = this._cantidad): string {
    return `${Math.trunc(cantidad)} und`;
  }

  toJSON(): iProductoSerializado {
    return {
      codigo: this._codigo,
      nombre: this._nombre,
      cantidad: Math.trunc(this._cantidad),
      precioCompraUSD: this._precioCompraUSD,
      precioVentaUSD: this._precioVentaUSD,
      tipo: this.tipo(),
      esExentoIVA: this._esExentoIVA,
    };
  }
}