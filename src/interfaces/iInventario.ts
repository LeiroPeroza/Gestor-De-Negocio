import { mProducto } from "../models/mProducto.js";
import { mTransaccion } from "../models/mTransaccion.js";
import { mUsuario } from "../models/mUsuario.js";
import { iArchivoExportado, iCierreDiario } from "./iExportacion.js";
import { iFiltrosInventario } from "./iProducto.js";
import {
  iDatosEncabezadoTicket,
  iFiltrosHistorial,
  iItemCarrito,
  iResumenCarrito,
  TipoOperacion,
} from "./iTransaccion.js";

export type PantallaApp =
  | "panel"
  | "inventario"
  | "historial"
  | "ticket"
  | "usuarios";
export type EstadoTasaBCV = "cargando" | "ok" | "offline";
export type EstadoConexion = "local" | "online" | "offline" | "sincronizando";
export type PeriodoPanel = "hoy" | "historico";

export interface iResumenStock {
  articulosDisponibles: number;
  totalArticulosCatalogo: number;
  articulosAgotados: number;
  totalUnidades: number;
  totalKilogramos: number;
}

export interface iDatosAgregarTicket {
  codigo: string;
  cantidad: number;
  tipoOperacion: TipoOperacion;
}

export interface iInventario {
  mostrarPantalla(pantalla: PantallaApp): void;
  aplicarPermisos(usuario: mUsuario): void;
  actualizarTasaBCV(texto: string, estado: EstadoTasaBCV): void;
  actualizarEstadoConexion(texto: string, estado: EstadoConexion): void;
  configurarModoNube(esNube: boolean, esAdmin: boolean): void;
  obtenerEncabezadoTicket(): iDatosEncabezadoTicket;
  obtenerFiltrosInventario(): iFiltrosInventario;
  obtenerFiltrosHistorial(): iFiltrosHistorial;
  obtenerPeriodoPanel(): PeriodoPanel;

  renderizarTabla(
    productosVisibles: mProducto[],
    totalCatalogo: number,
    tasaBCV: number,
    capitalInvertidoUSD: number,
    valorVentaUSD: number
  ): void;
  renderizarSelectProductos(productos: mProducto[]): void;
  renderizarCarrito(
    carrito: iItemCarrito[],
    resumen: iResumenCarrito,
    tasaBCV: number
  ): void;
  renderizarHistorial(
    historialVisible: mTransaccion[],
    totalHistorial: number
  ): void;
 renderizarDashboard(
    gananciaUSD: number,
    totalVentasUSD: number,
    totalComprasUSD: number,
    capitalInvertidoUSD: number,
    resumenStock: iResumenStock,
    tasaBCV: number,
    alertas: mProducto[],
    periodo: PeriodoPanel
  ): void;

  reiniciarFormularioTicket(): void;
  establecerProcesandoTicket(procesando: boolean): void;
  mostrarErrorTicket(mensaje: string): void;
  limpiarErrorTicket(): void;
  mostrarNotificacion(mensaje: string): void;
  abrirConfirmacion(
    titulo: string,
    mensaje: string,
    alConfirmar: () => void,
    textoBotonAceptar?: string
  ): void;
  cerrarConfirmacion(): void;

  abrirCierreDiario(cierre: iCierreDiario): void;
  renderizarCierreDiario(cierre: iCierreDiario): void;
  cerrarCierreDiario(): void;
  abrirModalTasaBCV(tasaActual: number, tieneTasa: boolean): void;
  cerrarModalTasaBCV(): void;
  mostrarErrorTasaBCV(mensaje: string): void;
  descargarArchivo(archivo: iArchivoExportado): void;

  onAgregarAlTicket(callback: (datos: iDatosAgregarTicket) => void): void;
  onCambiarCantidadCarrito(
    callback: (indice: number, direccion: -1 | 1) => void
  ): void;
  onEliminarDelCarrito(callback: (indice: number) => void): void;
  onReintentarTasaBCV(callback: () => void): void;
  onGuardarTasaManual(callback: (tasa: number) => void): void;
  onAbrirModalTasaBCV(callback: () => void): void;
  onMigrarNube(callback: () => void): void;
  onSincronizarPendientes(callback: () => void): void;
  onProcesarTicket(callback: () => void): void;
  onCancelarTicket(callback: () => void): void;
  onEditarProducto(callback: (codigo: string) => void): void;
  onSolicitarEliminarProducto(callback: (codigo: string) => void): void;
  onCambiarFiltrosInventario(callback: () => void): void;
  onCambiarFiltrosHistorial(callback: () => void): void;
  onCambiarPeriodoPanel(callback: () => void): void;
  onSolicitarBorrarHistorial(callback: () => void): void;
  onAbrirCierreDiario(callback: (fecha: string) => void): void;
  onCambiarFechaCierre(callback: (fecha: string) => void): void;
  onExportarCierreCSV(callback: (fecha: string) => void): void;
  onExportarRespaldoJSON(callback: () => void): void;
  onImportarRespaldoJSON(callback: (contenido: string) => void): void;
}