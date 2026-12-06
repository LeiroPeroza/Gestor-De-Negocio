export class mProducto {
    static TASA_IVA = 0.16;
    _codigo;
    _nombre;
    _cantidad;
    _precioUSD;
    _esExentoIVA;
    constructor({ codigo, nombre, cantidad, precioUSD, esExentoIVA = false, }) {
        this._codigo = codigo.trim();
        this._nombre = nombre.trim();
        this._cantidad = +cantidad < 0 || Number.isNaN(+cantidad) ? 0 : +cantidad;
        this._precioUSD = +precioUSD < 0 || Number.isNaN(+precioUSD) ? 0 : +precioUSD;
        this._esExentoIVA = Boolean(esExentoIVA);
    }
    set codigo(valor) {
        this._codigo = valor.trim();
    }
    get codigo() {
        return this._codigo;
    }
    set nombre(valor) {
        this._nombre = valor.trim();
    }
    get nombre() {
        return this._nombre;
    }
    set cantidad(valor) {
        const numero = +valor;
        this._cantidad = Number.isNaN(numero) || numero < 0 ? 0 : numero;
    }
    get cantidad() {
        return this._cantidad;
    }
    set precioUSD(valor) {
        const numero = +valor;
        this._precioUSD = Number.isNaN(numero) || numero < 0 ? 0 : numero;
    }
    get precioUSD() {
        return this._precioUSD;
    }
    set esExentoIVA(valor) {
        this._esExentoIVA = Boolean(valor);
    }
    get esExentoIVA() {
        return this._esExentoIVA;
    }
    tasaIVA() {
        return this._esExentoIVA ? 0 : mProducto.TASA_IVA;
    }
    etiquetaFiscal() {
        return this._esExentoIVA ? "Exento" : "IVA 16%";
    }
    calcIVA(subtotalUSD) {
        return +(subtotalUSD * this.tasaIVA()).toFixed(2);
    }
    calcTotalConIVA(cantidadOperacion) {
        const subtotal = this.calcSubtotalUSD(cantidadOperacion);
        return +(subtotal + this.calcIVA(subtotal)).toFixed(2);
    }
    calcPrecioBs(tasaBCV) {
        return +(this._precioUSD * tasaBCV).toFixed(2);
    }
    calcValorStockUSD() {
        return this.calcSubtotalUSD(this._cantidad);
    }
    tieneStockBajo() {
        return this._cantidad < this.stockMinimoAlerta();
    }
    aumentarStock(cantidad) {
        this._cantidad = +(this._cantidad + cantidad).toFixed(3);
    }
    descontarStock(cantidad) {
        const nuevoStock = +(this._cantidad - cantidad).toFixed(3);
        this._cantidad = nuevoStock < 0 ? 0 : nuevoStock;
    }
}
