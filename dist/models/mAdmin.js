import { mUsuario } from "./mUsuario.js";
export class mAdmin extends mUsuario {
    constructor({ id, nombre, usuario, pin, activo = true, }) {
        super({ id, nombre, usuario, pin, activo });
    }
    rol() {
        return "admin";
    }
    etiquetaRol() {
        return "Administrador";
    }
    detalleAsignacion() {
        return "Acceso total al sistema";
    }
    puedeGestionarProductos() {
        return true;
    }
    puedeVerCostosYGanancias() {
        return true;
    }
    puedeRegistrarCompras() {
        return true;
    }
    puedeGestionarRespaldos() {
        return true;
    }
    puedeBorrarHistorial() {
        return true;
    }
    puedeGestionarUsuarios() {
        return true;
    }
    toJSON() {
        return {
            id: this._id,
            nombre: this._nombre,
            usuario: this._usuario,
            pin: this._pin,
            rol: this.rol(),
            activo: this._activo,
        };
    }
}
