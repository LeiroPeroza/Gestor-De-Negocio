import { iProductoSerializado, TipoProducto } from "../interfaces/iProducto.js";

export abstract class mProducto {
  static readonly TASA_IVA: number = 0.16;

  protected _codigo: string;
  protected _nombre: string;
  protected _cantidad: number;
  protected _precioUSD: number;
  protected _esExentoIVA: boolean;

  constructor({
    codigo,
    nombre,
    cantidad,
    precioUSD,
    esExentoIVA = false,
  }: {
    codigo: string;
    nombre: string;
    cantidad: number;
    precioUSD: number;
    esExentoIVA?: boolean;
  }) {
    this._codigo = codigo.trim();
    this._nombre = nombre.trim();
    this._cantidad = +cantidad < 0 || Number.isNaN(+cantidad) ? 0 : +cantidad;
    this._precioUSD = +precioUSD < 0 || Number.isNaN(+precioUSD) ? 0 : +precioUSD;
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

  set precioUSD(valor: number) {
    const numero = +valor;
    this._precioUSD = Number.isNaN(numero) || numero < 0 ? 0 : numero;
  }

  get precioUSD(): number {
    return this._precioUSD;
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

  calcTotalConIVA(cantidadOperacion: number): number {
    const subtotal = this.calcSubtotalUSD(cantidadOperacion);
    return +(subtotal + this.calcIVA(subtotal)).toFixed(2);
  }

  calcPrecioBs(tasaBCV: number): number {
    return +(this._precioUSD * tasaBCV).toFixed(2);
  }

  calcValorStockUSD(): number {
    return this.calcSubtotalUSD(this._cantidad);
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
  abstract calcSubtotalUSD(cantidadOperacion: number): number;
  abstract formatearCantidad(cantidad?: number): string;
  abstract toJSON(): iProductoSerializado;
}