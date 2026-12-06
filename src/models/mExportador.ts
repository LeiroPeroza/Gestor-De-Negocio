import { iArchivoExportado } from "../interfaces/iExportacion.js";

export abstract class mExportador {
  protected _prefijoArchivo: string;
  protected _fecha: string;

  constructor({
    prefijoArchivo,
    fecha,
  }: {
    prefijoArchivo: string;
    fecha: string;
  }) {
    this._prefijoArchivo = prefijoArchivo.trim() || "reporte";
    this._fecha = fecha.trim();
  }

  set prefijoArchivo(valor: string) {
    this._prefijoArchivo = valor.trim() || "reporte";
  }

  get prefijoArchivo(): string {
    return this._prefijoArchivo;
  }

  set fecha(valor: string) {
    this._fecha = valor.trim();
  }

  get fecha(): string {
    return this._fecha;
  }

  generarArchivo(): iArchivoExportado {
    return {
      nombreArchivo: `${this._prefijoArchivo}_${this._fecha}.${this.extension()}`,
      mimeType: this.mimeType(),
      contenido: this.construirContenido(),
    };
  }

  abstract extension(): string;
  abstract mimeType(): string;
  abstract construirContenido(): string;
}