import { iCierreDiario } from "../interfaces/iExportacion.js";
import { mExportador } from "./mExportador.js";

export class mExportadorCierreCSV extends mExportador {
  protected _cierre: iCierreDiario;

  constructor({ cierre }: { cierre: iCierreDiario }) {
    super({
      prefijoArchivo: "cierre_diario_bodega",
      fecha: cierre.fecha,
    });
    this._cierre = cierre;
  }

  extension(): string {
    return "csv";
  }

  mimeType(): string {
    return "text/csv;charset=utf-8;";
  }

  private escaparCelda(valor: string | number): string {
    const texto = String(valor);
    if (/[",\r\n]/.test(texto)) {
      return `"${texto.replace(/"/g, '""')}"`;
    }
    return texto;
  }

  private fila(celdas: Array<string | number>): string {
    return celdas.map((c) => this.escaparCelda(c)).join(",");
  }

  construirContenido(): string {
    const lineas: string[] = [];

    lineas.push(this.fila(["CIERRE DIARIO DE CAJA"]));
    lineas.push(this.fila(["Fecha", this._cierre.fecha]));
    lineas.push(
      this.fila(["Tasa BCV (Bs/USD)", this._cierre.tasaBCV.toFixed(2)])
    );
    lineas.push("");

    lineas.push(
      this.fila([
        "Ticket",
        "Fecha",
        "Contraparte",
        "Operador",
        "Tipo",
        "Subtotal USD",
        "IVA USD",
        "Ganancia USD",
        "Total USD",
        "Total Bs",
        "Detalle",
      ])
    );

    for (const tx of this._cierre.transacciones) {
      const totalBs = +(tx.totalUSD * this._cierre.tasaBCV).toFixed(2);
      lineas.push(
        this.fila([
          tx.ticket,
          tx.fecha,
          tx.contraparte,
          tx.usuario,
          tx.etiquetaTipo(),
          tx.subtotalUSD.toFixed(2),
          tx.ivaUSD.toFixed(2),
          tx.impactoGananciaUSD().toFixed(2),
          tx.totalUSD.toFixed(2),
          totalBs.toFixed(2),
          tx.detalle.join(" | "),
        ])
      );
    }

    lineas.push("");
    lineas.push(this.fila(["RESUMEN DEL CIERRE"]));
    lineas.push(
      this.fila(["Tickets procesados", this._cierre.cantidadTickets])
    );
    lineas.push(
      this.fila(["Total Ventas USD", this._cierre.totalVentasUSD.toFixed(2)])
    );
    lineas.push(
      this.fila(["Total Ventas Bs", this._cierre.totalVentasBs.toFixed(2)])
    );
    lineas.push(
      this.fila([
        "Ganancia Bruta del Día USD",
        this._cierre.gananciaBrutaUSD.toFixed(2),
      ])
    );
    lineas.push(
      this.fila([
        "Ganancia Bruta del Día Bs",
        this._cierre.gananciaBrutaBs.toFixed(2),
      ])
    );
    lineas.push(
      this.fila(["IVA Recaudado USD", this._cierre.ivaRecaudadoUSD.toFixed(2)])
    );
    lineas.push(
      this.fila(["Total Compras USD", this._cierre.totalComprasUSD.toFixed(2)])
    );
    lineas.push(
      this.fila(["Total Compras Bs", this._cierre.totalComprasBs.toFixed(2)])
    );
    lineas.push(
      this.fila(["Balance Neto USD", this._cierre.balanceNetoUSD.toFixed(2)])
    );
    lineas.push(
      this.fila(["Balance Neto Bs", this._cierre.balanceNetoBs.toFixed(2)])
    );

    return `\uFEFF${lineas.join("\r\n")}`;
  }
}