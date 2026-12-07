import {
  iDatosAgregarTicket,
  iInventario,
} from "../interfaces/iInventario.js";
import { mExportador } from "../models/mExportador.js";
import { mExportadorCierreCSV } from "../models/mExportadorCierreCSV.js";
import { mExportadorRespaldoJSON } from "../models/mExportadorRespaldoJSON.js";
import { mInventario } from "../models/mInventario.js";

export class cInventario {
  private modelo: mInventario;
  private vista: iInventario;
  private alSolicitarEdicion: ((codigo: string) => void) | null = null;

  constructor(modelo: mInventario, vista: iInventario) {
    this.modelo = modelo;
    this.vista = vista;

    this.vista.onAgregarAlTicket((datos) => this.agregarAlTicket(datos));
    this.vista.onEliminarDelCarrito((indice) =>
      this.eliminarDelCarrito(indice)
    );
    this.vista.onProcesarTicket(() => this.procesarTicket());
    this.vista.onCancelarTicket(() => this.cancelarTicket());
    this.vista.onEditarProducto((codigo) => {
      if (this.alSolicitarEdicion) this.alSolicitarEdicion(codigo);
    });
    this.vista.onSolicitarEliminarProducto((codigo) =>
      this.solicitarEliminacion(codigo)
    );
    this.vista.onCambiarFiltrosInventario(() => this.refrescarTablaInventario());
    this.vista.onCambiarFiltrosHistorial(() => this.refrescarTablaHistorial());

    this.vista.onAbrirCierreDiario((fecha) => {
      const cierre = this.modelo.generarCierreDiario(fecha);
      this.vista.abrirCierreDiario(cierre);
    });
    this.vista.onCambiarFechaCierre((fecha) => {
      const cierre = this.modelo.generarCierreDiario(fecha);
      this.vista.renderizarCierreDiario(cierre);
    });
    this.vista.onExportarCierreCSV((fecha) => this.exportarCierreCSV(fecha));
    this.vista.onExportarRespaldoJSON(() => this.exportarRespaldoJSON());
    this.vista.onImportarRespaldoJSON((contenido) =>
      this.solicitarRestauracionRespaldo(contenido)
    );
  }

  registrarEditorProducto(callback: (codigo: string) => void): void {
    this.alSolicitarEdicion = callback;
  }

  iniciar(): void {
    this.refrescarVistas();
    void this.cargarTasaBCV();
  }

  notificar(mensaje: string): void {
    this.vista.mostrarNotificacion(mensaje);
  }

  refrescarTablaInventario(): void {
    const filtros = this.vista.obtenerFiltrosInventario();
    const filtrados = this.modelo.filtrarProductos(filtros);

    this.vista.renderizarTabla(
      filtrados,
      this.modelo.listaProductos.length,
      this.modelo.tasaActualBCV,
      this.modelo.calcCapitalInvertidoInventario(),
      this.modelo.calcValorVentaInventario()
    );
  }

  refrescarTablaHistorial(): void {
    const filtros = this.vista.obtenerFiltrosHistorial();
    const filtrados = this.modelo.filtrarHistorial(filtros);

    this.vista.renderizarHistorial(
      filtrados,
      this.modelo.historialTransacciones.length
    );
  }

  refrescarVistas(): void {
    this.refrescarTablaInventario();
    this.vista.renderizarSelectProductos(this.modelo.listaProductos);
    this.vista.renderizarCarrito(
      this.modelo.carritoActual,
      this.modelo.calcResumenCarrito(),
      this.modelo.tasaActualBCV
    );
    this.refrescarTablaHistorial();
    this.vista.renderizarDashboard(
      this.modelo.calcGananciaTotalHistoricaUSD(),
      this.modelo.calcTotalVentasHistoricasUSD(),
      this.modelo.calcTotalComprasHistoricasUSD(),
      this.modelo.calcCapitalInvertidoInventario(),
      this.modelo.calcTotalArticulos(),
      this.modelo.tasaActualBCV,
      this.modelo.obtenerAlertasStock()
    );
  }

  private ejecutarExportacion(
    exportador: mExportador,
    mensajeExito: string
  ): void {
    const archivo = exportador.generarArchivo();
    this.vista.descargarArchivo(archivo);
    this.vista.mostrarNotificacion(mensajeExito);
  }

  private exportarCierreCSV(fecha: string): void {
    const cierre = this.modelo.generarCierreDiario(fecha);
    const exportador = new mExportadorCierreCSV({ cierre });
    this.ejecutarExportacion(
      exportador,
      `Cierre diario del ${cierre.fecha} exportado a CSV.`
    );
  }

  private exportarRespaldoJSON(): void {
    const respaldo = this.modelo.crearObjetoRespaldo();
    const exportador = new mExportadorRespaldoJSON({ respaldo });
    this.ejecutarExportacion(
      exportador,
      `Respaldo completo generado (${respaldo.productos.length} artículos y ${respaldo.historialTransacciones.length} transacciones).`
    );
  }

  private solicitarRestauracionRespaldo(contenidoJSON: string): void {
    this.vista.abrirConfirmacion(
      "Restaurar respaldo",
      "Esta acción reemplazará el inventario y el historial actuales por los datos del archivo JSON seleccionado. ¿Deseas continuar?",
      () => {
        const resultado = this.modelo.restaurarDesdeRespaldoJSON(contenidoJSON);
        this.refrescarVistas();
        this.vista.mostrarNotificacion(resultado.mensaje);
      },
      "Restaurar respaldo"
    );
  }

  private solicitarEliminacion(codigo: string): void {
    const producto = this.modelo.buscarProducto(codigo);
    if (!producto) return;

    this.vista.abrirConfirmacion(
      "Eliminar artículo",
      `¿Seguro que deseas eliminar "${producto.nombre}" del catálogo? Las transacciones históricas existentes se conservarán.`,
      () => {
        const resultado = this.modelo.eliminarProducto(codigo);
        this.refrescarVistas();
        this.vista.mostrarNotificacion(resultado.mensaje);
      },
      "Eliminar"
    );
  }

  private agregarAlTicket(datos: iDatosAgregarTicket): void {
    this.vista.limpiarErrorTicket();

    if (!datos.codigo) {
      this.vista.mostrarErrorTicket(
        "Selecciona un artículo de la lista para agregarlo al ticket."
      );
      return;
    }

    const resultado = this.modelo.agregarAlCarrito(
      datos.codigo,
      datos.cantidad,
      datos.tipoOperacion
    );

    if (!resultado.ok && resultado.mensaje) {
      this.vista.mostrarErrorTicket(resultado.mensaje);
      return;
    }

    this.vista.renderizarCarrito(
      this.modelo.carritoActual,
      this.modelo.calcResumenCarrito(),
      this.modelo.tasaActualBCV
    );
    this.vista.reiniciarFormularioTicket();
  }

  private eliminarDelCarrito(indice: number): void {
    this.modelo.eliminarDelCarrito(indice);
    this.vista.renderizarCarrito(
      this.modelo.carritoActual,
      this.modelo.calcResumenCarrito(),
      this.modelo.tasaActualBCV
    );
  }

  private procesarTicket(): void {
    this.vista.limpiarErrorTicket();
    this.vista.establecerProcesandoTicket(true);

    const encabezado = this.vista.obtenerEncabezadoTicket();
    const resultado = this.modelo.procesarTicket(encabezado);

    this.vista.establecerProcesandoTicket(false);

    if (!resultado.ok) {
      this.vista.mostrarErrorTicket(resultado.mensaje);
      return;
    }

    this.vista.reiniciarFormularioTicket();
    this.refrescarVistas();
    this.vista.mostrarPantalla("historial");
    this.vista.mostrarNotificacion(resultado.mensaje);
  }

  private cancelarTicket(): void {
    this.modelo.limpiarCarrito();
    this.vista.limpiarErrorTicket();
    this.vista.renderizarCarrito(
      this.modelo.carritoActual,
      this.modelo.calcResumenCarrito(),
      this.modelo.tasaActualBCV
    );
    this.vista.reiniciarFormularioTicket();
    this.vista.mostrarPantalla("historial");
  }

  private async cargarTasaBCV(): Promise<void> {
    try {
      this.vista.actualizarTasaBCV("Tasa BCV: Consultando...", "cargando");

      const respuesta = await fetch(
        "https://ve.dolarapi.com/v1/dolares/oficial"
      );
      if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);

      const datos: { promedio?: number } = await respuesta.json();
      if (!datos.promedio) throw new Error("Respuesta sin tasa promedio");

      this.modelo.tasaActualBCV = datos.promedio;
      this.vista.actualizarTasaBCV(
        `Tasa BCV: Bs ${this.modelo.tasaActualBCV.toFixed(2)}`,
        "ok"
      );
      this.refrescarVistas();
    } catch (error) {
      console.error("Error consultando DolarAPI:", error);
      this.vista.actualizarTasaBCV(
        `Tasa BCV (offline): Bs ${this.modelo.tasaActualBCV.toFixed(2)}`,
        "offline"
      );
      this.refrescarVistas();
    }
  }
}