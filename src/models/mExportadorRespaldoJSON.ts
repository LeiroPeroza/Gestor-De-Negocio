import { iRespaldoNegocio } from "../interfaces/iExportacion.js";
import { mExportador } from "./mExportador.js";

export class mExportadorRespaldoJSON extends mExportador {
  protected _respaldo: iRespaldoNegocio;

  constructor({ respaldo }: { respaldo: iRespaldoNegocio }) {
    super({
      prefijoArchivo: "respaldo_bodega",
      fecha: respaldo.fechaRespaldo,
    });
    this._respaldo = respaldo;
  }

  extension(): string {
    return "json";
  }

  mimeType(): string {
    return "application/json;charset=utf-8;";
  }

  construirContenido(): string {
    return JSON.stringify(this._respaldo, null, 2);
  }
}