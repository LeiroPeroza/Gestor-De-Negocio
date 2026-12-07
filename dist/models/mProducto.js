export class mProducto {
    static TASA_IVA = 0.16;
    _codigo;
    _nombre;
    _cantidad;
    _precioCompraUSD;
    _precioVentaUSD;
    _esExentoIVA;
    constructor({ codigo, nombre, cantidad, precioCompraUSD, precioVentaUSD, esExentoIVA = false, }) {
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
    set precioCompraUSD(valor) {
        const numero = +valor;
        this._precioCompraUSD = Number.isNaN(numero) || numero < 0 ? 0 : numero;
    }
    get precioCompraUSD() {
        return this._precioCompraUSD;
    }
    set precioVentaUSD(valor) {
        const numero = +valor;
        this._precioVentaUSD = Number.isNaN(numero) || numero < 0 ? 0 : numero;
    }
    get precioVentaUSD() {
        return this._precioVentaUSD;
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
    calcPrecioCompraBs(tasaBCV) {
        return +(this._precioCompraUSD * tasaBCV).toFixed(2);
    }
    calcPrecioVentaBs(tasaBCV) {
        return +(this._precioVentaUSD * tasaBCV).toFixed(2);
    }
    calcGananciaUnitariaUSD() {
        return +(this._precioVentaUSD - this._precioCompraUSD).toFixed(2);
    }
    calcPorcentajeGanancia() {
        if (this._precioCompraUSD <= 0)
            return 0;
        return +(((this._precioVentaUSD - this._precioCompraUSD) / this._precioCompraUSD) *
            100).toFixed(1);
    }
    calcCostoStockUSD() {
        return this.calcSubtotalPorOperacionUSD(this._cantidad, "compra");
    }
    calcValorVentaStockUSD() {
        return this.calcSubtotalPorOperacionUSD(this._cantidad, "venta");
    }
    calcGananciaOperacionUSD(cantidadOperacion, tipoOperacion) {
        if (tipoOperacion === "compra")
            return 0;
        return +(this.calcGananciaUnitariaUSD() * cantidadOperacion).toFixed(2);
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
