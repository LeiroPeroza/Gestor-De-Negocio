import { mTransaccion } from "../models/mTransaccion.js";
import { iProductoSerializado } from "./iProducto.js";
import { iTransaccionSerializada } from "./iTransaccion.js";

export interface iCierreDiario {
  fecha: string;
  tasaBCV: number;
  cantidadTickets: number;
  cantidadVentas: number;
  cantidadCompras: number;
  cantidadMixtas: number;
  totalVentasUSD: number;
  totalVentasBs: number;
  totalComprasUSD: number;
  totalComprasBs: number;
  ivaRecaudadoUSD: number;
  gananciaBrutaUSD: number;
  gananciaBrutaBs: number;
  balanceNetoUSD: number;
  balanceNetoBs: number;
  transacciones: mTransaccion[];
}

export interface iArchivoExportado {
  nombreArchivo: string;
  mimeType: string;
  contenido: string;
}

export interface iRespaldoNegocio {
  version: string;
  fechaRespaldo: string;
  tasaActualBCV: number;
  productos: iProductoSerializado[];
  historialTransacciones: iTransaccionSerializada[];
}