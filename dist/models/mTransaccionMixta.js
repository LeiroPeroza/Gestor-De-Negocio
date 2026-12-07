import { mTransaccion } from "./mTransaccion.js";
export class mTransaccionMixta extends mTransaccion {
    _totalVentasUSD;
    _totalComprasUSD;
    constructor({ ticket, fecha, contraparte, usuario, subtotalUSD, ivaUSD, totalUSD, gananciaUSD = 0, totalVentasUSD, totalComprasUSD, detalle, }) {
        super({
            ticket,
            fecha,
            contraparte,
            usuario,
            subtotalUSD,
            ivaUSD,
            totalUSD,
            gananciaUSD,
            detalle,
        });
        this._totalVentasUSD = +totalVentasUSD;
        this._totalComprasUSD = +totalComprasUSD;
    }
    tipo() {
        return "mixta";
    }
    etiquetaTipo() {
        return "MIXTA";
    }
    impactoVentasUSD() {
        return this._totalVentasUSD;
    }
    impactoComprasUSD() {
        return this._totalComprasUSD;
    }
    impactoGananciaUSD() {
        return this._gananciaUSD;
    }
    aplicarAlInventario(items, buscarProducto) {
        for (const item of items) {
            const producto = buscarProducto(item.codigo);
            if (!producto)
                continue;
            if (item.tipoOperacion === "venta") {
                producto.descontarStock(item.cantidad);
            }
            else {
                producto.aumentarStock(item.cantidad);
            }
        }
    }
    toJSON() {
        return {
            ticket: this._ticket,
            fecha: this._fecha,
            contraparte: this._contraparte,
            usuario: this._usuario,
            tipo: this.tipo(),
            subtotalUSD: this._subtotalUSD,
            ivaUSD: this._ivaUSD,
            gananciaUSD: this._gananciaUSD,
            totalVentasUSD: this._totalVentasUSD,
            totalComprasUSD: this._totalComprasUSD,
            totalMovimientoUSD: this._totalUSD,
            detalle: this._detalle,
        };
    }
}
