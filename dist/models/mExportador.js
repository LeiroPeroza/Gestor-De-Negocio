export class mExportador {
    _prefijoArchivo;
    _fecha;
    constructor({ prefijoArchivo, fecha, }) {
        this._prefijoArchivo = prefijoArchivo.trim() || "reporte";
        this._fecha = fecha.trim();
    }
    set prefijoArchivo(valor) {
        this._prefijoArchivo = valor.trim() || "reporte";
    }
    get prefijoArchivo() {
        return this._prefijoArchivo;
    }
    set fecha(valor) {
        this._fecha = valor.trim();
    }
    get fecha() {
        return this._fecha;
    }
    generarArchivo() {
        return {
            nombreArchivo: `${this._prefijoArchivo}_${this._fecha}.${this.extension()}`,
            mimeType: this.mimeType(),
            contenido: this.construirContenido(),
        };
    }
}
