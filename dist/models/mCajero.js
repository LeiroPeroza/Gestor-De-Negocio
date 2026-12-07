import { mUsuario } from "./mUsuario.js";
export class mCajero extends mUsuario {
    _cajaAsignada;
    constructor({ id, nombre, usuario, pin, activo = true, cajaAsignada = "Caja 1", }) {
        super({ id, nombre, usuario, pin, activo });
        this._cajaAsignada = cajaAsignada.trim() || "Caja 1";
    }
    set cajaAsignada(valor) {
        this._cajaAsignada = valor.trim() || "Caja 1";
    }
    get cajaAsignada() {
        return this._cajaAsignada;
    }
    rol() {
        return "cajero";
    }
    etiquetaRol() {
        return "Cajero";
    }
    detalleAsignacion() {
        return `Asignado a ${this._cajaAsignada}`;
    }
    puedeGestionarProductos() {
        return false;
    }
    puedeVerCostosYGanancias() {
        return false;
    }
    puedeRegistrarCompras() {
        return false;
    }
    puedeGestionarRespaldos() {
        return false;
    }
    puedeBorrarHistorial() {
        return false;
    }
    puedeGestionarUsuarios() {
        return false;
    }
    toJSON() {
        return {
            id: this._id,
            nombre: this._nombre,
            usuario: this._usuario,
            pin: this._pin,
            rol: this.rol(),
            activo: this._activo,
            cajaAsignada: this._cajaAsignada,
        };
    }
}
