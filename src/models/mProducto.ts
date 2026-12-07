import { iProductoSerializado, TipoProducto } from "../interfaces/iProducto.js";
import { TipoOperacion } from "../interfaces/iTransaccion.js";

export abstract class mProducto {
  static readonly TASA_IVA: number = 0.16;

  protected _codigo: string;
  protected _nombre: string;
  protected _cantidad: number;
  protected _precioCompraUSD: number;
  protected _precioVentaUSD: number;
  protected _esExentoIVA: boolean;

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
    this._codigo = codigo.trim();
    this._nombre = nombre.trim();
    this._cantidad = +cantidad < 0 || Number.isNaN(+cantidad) ? 0 : +cantidad;
    this._precioCompraUSD =
      +precioCompraUSD < 0 || Number.isNaN(+precioCompraUSD)
        ? 0
        : +precioCompraUSD;
    this._precioVentaUSD =
      +precioVentaUSD < 0 || Number.isNaN(+precioVentaUSD)
        ? 0
        : +precioVentaUSD;
    this._esExentoIVA = Boolean(esExentoIVA);
  }

  set codigo(valor: string) {
    this._codigo = valor.trim();
  }

  get codigo(): string {
    return this._codigo;
  }

  set nombre(valor: string) {
    this._nombre = valor.trim();
  }

  get nombre(): string {
    return this._nombre;
  }

  set cantidad(valor: number) {
    const numero = +valor;
    this._cantidad = Number.isNaN(numero) || numero < 0 ? 0 : numero;
  }

  get cantidad(): number {
    return this._cantidad;
  }

  set precioCompraUSD(valor: number) {
    const numero = +valor;
    this._precioCompraUSD = Number.isNaN(numero) || numero < 0 ? 0 : numero;
  }

  get precioCompraUSD(): number {
    return this._precioCompraUSD;
  }

  set precioVentaUSD(valor: number) {
    const numero = +valor;
    this._precioVentaUSD = Number.isNaN(numero) || numero < 0 ? 0 : numero;
  }

  get precioVentaUSD(): number {
    return this._precioVentaUSD;
  }

  set esExentoIVA(valor: boolean) {
    this._esExentoIVA = Boolean(valor);
  }

  get esExentoIVA(): boolean {
    return this._esExentoIVA;
  }

  tasaIVA(): number {
    return this._esExentoIVA ? 0 : mProducto.TASA_IVA;
  }

  etiquetaFiscal(): string {
    return this._esExentoIVA ? "Exento" : "IVA 16%";
  }

  calcIVA(subtotalUSD: number): number {
    return +(subtotalUSD * this.tasaIVA()).toFixed(2);
  }

  calcPrecioCompraBs(tasaBCV: number): number {
    return +(this._precioCompraUSD * tasaBCV).toFixed(2);
  }

  calcPrecioVentaBs(tasaBCV: number): number {
    return +(this._precioVentaUSD * tasaBCV).toFixed(2);
  }

  calcGananciaUnitariaUSD(): number {
    return +(this._precioVentaUSD - this._precioCompraUSD).toFixed(2);
  }

  calcPorcentajeGanancia(): number {
    if (this._precioCompraUSD <= 0) return 0;
    return +(
      ((this._precioVentaUSD - this._precioCompraUSD) / this._precioCompraUSD) *
      100
    ).toFixed(1);
  }

  calcCostoStockUSD(): number {
    return this.calcSubtotalPorOperacionUSD(this._cantidad, "compra");
  }

  calcValorVentaStockUSD(): number {
    return this.calcSubtotalPorOperacionUSD(this._cantidad, "venta");
  }

  calcGananciaOperacionUSD(
    cantidadOperacion: number,
    tipoOperacion: TipoOperacion
  ): number {
    if (tipoOperacion === "compra") return 0;
    return +(this.calcGananciaUnitariaUSD() * cantidadOperacion).toFixed(2);
  }

  tieneStockBajo(): boolean {
    return this._cantidad < this.stockMinimoAlerta();
  }

  aumentarStock(cantidad: number): void {
    this._cantidad = +(this._cantidad + cantidad).toFixed(3);
  }

  descontarStock(cantidad: number): void {
    const nuevoStock = +(this._cantidad - cantidad).toFixed(3);
    this._cantidad = nuevoStock < 0 ? 0 : nuevoStock;
  }

  abstract tipo(): TipoProducto;
  abstract unidadMedida(): string;
  abstract stockMinimoAlerta(): number;
  abstract validarCantidad(cantidad: number, permitirCero?: boolean): boolean;
  abstract calcSubtotalPorOperacionUSD(
    cantidadOperacion: number,
    tipoOperacion: TipoOperacion
  ): number;
  abstract formatearCantidad(cantidad?: number): string;
  abstract toJSON(): iProductoSerializado;
}