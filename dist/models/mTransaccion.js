export class mTransaccion {
    _ticket;
    _fecha;
    _contraparte;
    _usuario;
    _subtotalUSD;
    _ivaUSD;
    _totalUSD;
    _detalle;
    constructor({ ticket, fecha, contraparte, usuario, subtotalUSD, ivaUSD, totalUSD, detalle, }) {
        this._ticket = ticket.trim();
        this._fecha = fecha.trim();
        this._contraparte = contraparte.trim() || "Mostrador";
        this._usuario = usuario.trim() || "Operador";
        this._subtotalUSD = +subtotalUSD;
        this._ivaUSD = +ivaUSD;
        this._totalUSD = +totalUSD;
        this._detalle = [...detalle];
    }
    get ticket() {
        return this._ticket;
    }
    get fecha() {
        return this._fecha;
    }
    get contraparte() {
        return this._contraparte;
    }
    get usuario() {
        return this._usuario;
    }
    get subtotalUSD() {
        return this._subtotalUSD;
    }
    get ivaUSD() {
        return this._ivaUSD;
    }
    get totalUSD() {
        return this._totalUSD;
    }
    get detalle() {
        return this._detalle;
    }
}
