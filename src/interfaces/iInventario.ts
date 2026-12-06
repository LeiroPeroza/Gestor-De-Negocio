import { mProducto } from "../models/mProducto.js";
import { mTransaccion } from "../models/mTransaccion.js";
import {
  iDatosEncabezadoTicket,
  iItemCarrito,
  iResumenCarrito,
  TipoOperacion,
} from "./iTransaccion.js";

export type PantallaApp = "panel" | "inventario" | "historial" | "ticket";
export type EstadoTasaBCV = "cargando" | "ok" | "offline";

export interface iDatosAgregarTicket {
  codigo: string;
  cantidad: number;
  tipoOperacion: TipoOperacion;
}

export interface iInventario {
  mostrarPantalla(pantalla: PantallaApp): void;
  actualizarTasaBCV(texto: string, estado: EstadoTasaBCV): void;
  obtenerEncabezadoTicket(): iDatosEncabezadoTicket;

  renderizarTabla(
    productos: mProducto[],
    tasaBCV: number,
    valorTotalUSD: number
  ): void;
  renderizarSelectProductos(productos: mProducto[]): void;
  renderizarCarrito(
    carrito: iItemCarrito[],
    resumen: iResumenCarrito,
    tasaBCV: number
  ): void;
  renderizarHistorial(historial: mTransaccion[]): void;
  renderizarDashboard(
    totalVentasUSD: number,
    totalComprasUSD: number,
    totalStock: number,
    tasaBCV: number,
    alertas: mProducto[]
  ): void;

  reiniciarFormularioTicket(): void;
  establecerProcesandoTicket(procesando: boolean): void;
  mostrarErrorTicket(mensaje: string): void;
  limpiarErrorTicket(): void;
  mostrarNotificacion(mensaje: string): void;

  onAgregarAlTicket(callback: (datos: iDatosAgregarTicket) => void): void;
  onEliminarDelCarrito(callback: (indice: number) => void): void;
  onProcesarTicket(callback: () => void): void;
  onCancelarTicket(callback: () => void): void;
}