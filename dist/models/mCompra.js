import { mTransaccion } from "./mTransaccion.js";
export class mCompra extends mTransaccion {
    _proveedor;
    constructor({ ticket, fecha, contraparte, usuario, subtotalUSD, ivaUSD, totalUSD, detalle, }) {
        super({
            ticket,
            fecha,
            contraparte: contraparte || "Proveedor General",
            usuario,
            subtotalUSD,
            ivaUSD,
            totalUSD,
            gananciaUSD: 0,
            detalle,
        });
        this._proveedor = this._contraparte;
    }
    get proveedor() {
        return this._proveedor;
    }
    tipo() {
        return "compra";
    }
    etiquetaTipo() {
        return "COMPRA";
    }
    impactoVentasUSD() {
        return 0;
    }
    impactoComprasUSD() {
        return this._totalUSD;
    }
    impactoGananciaUSD() {
        return 0;
    }
    aplicarAlInventario(items, buscarProducto) {
        for (const item of items) {
            const producto = buscarProducto(item.codigo);
            if (producto) {
                producto.aumentarStock(item.cantidad);
            }
        }
    }
    toJSON() {
        return {
            ticket: this._ticket,
            fecha: this._fecha,
            contraparte: this._proveedor,
            usuario: this._usuario,
            tipo: this.tipo(),
            subtotalUSD: this._subtotalUSD,
            ivaUSD: this._ivaUSD,
            gananciaUSD: 0,
            totalVentasUSD: 0,
            totalComprasUSD: this._totalUSD,
            totalMovimientoUSD: this._totalUSD,
            detalle: this._detalle,
        };
    }
}
