import { mProducto } from "./mProducto.js";
export class mProductoUnidad extends mProducto {
    constructor({ codigo, nombre, cantidad, precioUSD, esExentoIVA = false, }) {
        super({
            codigo,
            nombre,
            cantidad: Math.trunc(+cantidad),
            precioUSD,
            esExentoIVA,
        });
    }
    tipo() {
        return "unidad";
    }
    unidadMedida() {
        return "und";
    }
    stockMinimoAlerta() {
        return 5;
    }
    validarCantidad(cantidad, permitirCero = false) {
        if (!Number.isInteger(cantidad))
            return false;
        return permitirCero ? cantidad >= 0 : cantidad > 0;
    }
    calcSubtotalUSD(cantidadOperacion) {
        return +(this._precioUSD * cantidadOperacion).toFixed(2);
    }
    formatearCantidad(cantidad = this._cantidad) {
        return `${Math.trunc(cantidad)} und`;
    }
    toJSON() {
        return {
            codigo: this._codigo,
            nombre: this._nombre,
            cantidad: Math.trunc(this._cantidad),
            precioUSD: this._precioUSD,
            tipo: this.tipo(),
            esExentoIVA: this._esExentoIVA,
        };
    }
}
