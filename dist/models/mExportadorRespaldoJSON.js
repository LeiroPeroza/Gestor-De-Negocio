import { mExportador } from "./mExportador.js";
export class mExportadorRespaldoJSON extends mExportador {
    _respaldo;
    constructor({ respaldo }) {
        super({
            prefijoArchivo: "respaldo_bodega",
            fecha: respaldo.fechaRespaldo,
        });
        this._respaldo = respaldo;
    }
    extension() {
        return "json";
    }
    mimeType() {
        return "application/json;charset=utf-8;";
    }
    construirContenido() {
        return JSON.stringify(this._respaldo, null, 2);
    }
}
