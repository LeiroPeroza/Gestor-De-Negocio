import { mProducto } from "./mProducto.js";
export class mProductoUnidad extends mProducto {
    constructor({ codigo, nombre, cantidad, precioCompraUSD, precioVentaUSD, esExentoIVA = false, }) {
        super({
            codigo,
            nombre,
            cantidad: Math.trunc(+cantidad),
            precioCompraUSD,
            precioVentaUSD,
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
    calcSubtotalPorOperacionUSD(cantidadOperacion, tipoOperacion) {
        const precio = tipoOperacion === "compra" ? this._precioCompraUSD : this._precioVentaUSD;
        return +(precio * cantidadOperacion).toFixed(2);
    }
    formatearCantidad(cantidad = this._cantidad) {
        return `${Math.trunc(cantidad)} und`;
    }
    toJSON() {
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
