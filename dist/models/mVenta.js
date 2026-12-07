import { mTransaccion } from "./mTransaccion.js";
export class mVenta extends mTransaccion {
    _cliente;
    constructor({ ticket, fecha, contraparte, usuario, subtotalUSD, ivaUSD, totalUSD, gananciaUSD = 0, detalle, }) {
        super({
            ticket,
            fecha,
            contraparte: contraparte || "Mostrador",
            usuario,
            subtotalUSD,
            ivaUSD,
            totalUSD,
            gananciaUSD,
            detalle,
        });
        this._cliente = this._contraparte;
    }
    get cliente() {
        return this._cliente;
    }
    tipo() {
        return "venta";
    }
    etiquetaTipo() {
        return "VENTA";
    }
    impactoVentasUSD() {
        return this._totalUSD;
    }
    impactoComprasUSD() {
        return 0;
    }
    impactoGananciaUSD() {
        return this._gananciaUSD;
    }
    aplicarAlInventario(items, buscarProducto) {
        for (const item of items) {
            const producto = buscarProducto(item.codigo);
            if (producto) {
                producto.descontarStock(item.cantidad);
            }
        }
    }
    toJSON() {
        return {
            ticket: this._ticket,
            fecha: this._fecha,
            contraparte: this._cliente,
            usuario: this._usuario,
            tipo: this.tipo(),
            subtotalUSD: this._subtotalUSD,
            ivaUSD: this._ivaUSD,
            gananciaUSD: this._gananciaUSD,
            totalVentasUSD: this._totalUSD,
            totalComprasUSD: 0,
            totalMovimientoUSD: this._totalUSD,
            detalle: this._detalle,
        };
    }
}
