export class mUsuario {
    _id;
    _nombre;
    _usuario;
    _pin;
    _activo;
    constructor({ id, nombre, usuario, pin, activo = true, }) {
        this._id = id.trim();
        this._nombre = nombre.trim();
        this._usuario = usuario.trim().toLowerCase();
        this._pin = pin.trim();
        this._activo = Boolean(activo);
    }
    get id() {
        return this._id;
    }
    set nombre(valor) {
        this._nombre = valor.trim();
    }
    get nombre() {
        return this._nombre;
    }
    set usuario(valor) {
        this._usuario = valor.trim().toLowerCase();
    }
    get usuario() {
        return this._usuario;
    }
    set pin(valor) {
        this._pin = valor.trim();
    }
    get pin() {
        return this._pin;
    }
    set activo(valor) {
        this._activo = Boolean(valor);
    }
    get activo() {
        return this._activo;
    }
    validarPin(pinIngresado) {
        return this._activo && this._pin === pinIngresado.trim();
    }
}
