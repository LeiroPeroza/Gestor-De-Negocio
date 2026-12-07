import { iProductoSerializado, TipoProducto } from "../interfaces/iProducto.js";
import { TipoOperacion } from "../interfaces/iTransaccion.js";
import { mProducto } from "./mProducto.js";

export class mProductoPeso extends mProducto {
  protected _pesoMinimoKg: number;

  constructor({
    codigo,
    nombre,
    cantidad,
    precioCompraUSD,
    precioVentaUSD,
    esExentoIVA = false,
    pesoMinimoKg = 0.05,
  }: {
    codigo: string;
    nombre: string;
    cantidad: number;
    precioCompraUSD: number;
    precioVentaUSD: number;
    esExentoIVA?: boolean;
    pesoMinimoKg?: number;
  }) {
    super({
      codigo,
      nombre,
      cantidad,
      precioCompraUSD,
      precioVentaUSD,
      esExentoIVA,
    });
    this._pesoMinimoKg = +pesoMinimoKg > 0 ? +pesoMinimoKg : 0.05;
  }

  set pesoMinimoKg(valor: number) {
    this._pesoMinimoKg = +valor > 0 ? +valor : 0.05;
  }

  get pesoMinimoKg(): number {
    return this._pesoMinimoKg;
  }

  tipo(): TipoProducto {
    return "peso";
  }

  unidadMedida(): string {
    return "kg";
  }

  stockMinimoAlerta(): number {
    return 2;
  }

  validarCantidad(cantidad: number, permitirCero: boolean = false): boolean {
    if (Number.isNaN(cantidad)) return false;
    return permitirCero ? cantidad >= 0 : cantidad >= this._pesoMinimoKg;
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
    return `${cantidad.toFixed(2)} kg`;
  }

  toJSON(): iProductoSerializado {
    return {
      codigo: this._codigo,
      nombre: this._nombre,
      cantidad: this._cantidad,
      precioCompraUSD: this._precioCompraUSD,
      precioVentaUSD: this._precioVentaUSD,
      tipo: this.tipo(),
      esExentoIVA: this._esExentoIVA,
      pesoMinimoKg: this._pesoMinimoKg,
    };
  }
}