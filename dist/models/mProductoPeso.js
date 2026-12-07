import { mProducto } from "./mProducto.js";
export class mProductoPeso extends mProducto {
    _pesoMinimoKg;
    constructor({ codigo, nombre, cantidad, precioCompraUSD, precioVentaUSD, esExentoIVA = false, pesoMinimoKg = 0.05, }) {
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
    set pesoMinimoKg(valor) {
        this._pesoMinimoKg = +valor > 0 ? +valor : 0.05;
    }
    get pesoMinimoKg() {
        return this._pesoMinimoKg;
    }
    tipo() {
        return "peso";
    }
    unidadMedida() {
        return "kg";
    }
    stockMinimoAlerta() {
        return 2;
    }
    validarCantidad(cantidad, permitirCero = false) {
        if (Number.isNaN(cantidad))
            return false;
        return permitirCero ? cantidad >= 0 : cantidad >= this._pesoMinimoKg;
    }
    calcSubtotalPorOperacionUSD(cantidadOperacion, tipoOperacion) {
        const precio = tipoOperacion === "compra" ? this._precioCompraUSD : this._precioVentaUSD;
        return +(precio * cantidadOperacion).toFixed(2);
    }
    formatearCantidad(cantidad = this._cantidad) {
        return `${cantidad.toFixed(2)} kg`;
    }
    toJSON() {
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
