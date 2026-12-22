import {
  iDatosAgregarTicket,
  iInventario,
} from "../interfaces/iInventario.js";
import { mExportador } from "../models/mExportador.js";
import { mExportadorCierreCSV } from "../models/mExportadorCierreCSV.js";
import { mExportadorRespaldoJSON } from "../models/mExportadorRespaldoJSON.js";
import { mInventario } from "../models/mInventario.js";
import { mUsuario } from "../models/mUsuario.js";

export class cInventario {
  private modelo: mInventario;
  private vista: iInventario;
  private usuarioActual: mUsuario | null = null;
  private alSolicitarEdicion: ((codigo: string) => void) | null = null;

  constructor(modelo: mInventario, vista: iInventario) {
    this.modelo = modelo;
    this.vista = vista;

    this.vista.onAgregarAlTicket((datos) => this.agregarAlTicket(datos));
    this.vista.onCambiarCantidadCarrito((indice, direccion) =>
      this.cambiarCantidadCarrito(indice, direccion)
    );
    this.vista.onEliminarDelCarrito((indice) =>
      this.eliminarDelCarrito(indice)
    );
    this.vista.onAbrirModalTasaBCV(() => {
      this.vista.abrirModalTasaBCV(
        this.modelo.tasaActualBCV,
        this.modelo.tieneTasaBCV
      );
    });
    this.vista.onReintentarTasaBCV(() => {
      void this.cargarTasaBCV(true);
    });
    this.vista.onGuardarTasaManual((tasa) => this.guardarTasaManual(tasa));

    window.addEventListener("beforeunload", (e: BeforeUnloadEvent) => {
      if (this.modelo.carritoActual.length > 0) {
        e.preventDefault();
        e.returnValue = "";
      }
    });
    this.vista.onProcesarTicket(() => this.procesarTicket());
    this.vista.onCancelarTicket(() => this.cancelarTicket());
    this.vista.onEditarProducto((codigo) => {
      if (!this.usuarioActual?.puedeGestionarProductos()) return;
      if (this.alSolicitarEdicion) this.alSolicitarEdicion(codigo);
    });
    this.vista.onSolicitarEliminarProducto((codigo) =>
      this.solicitarEliminacion(codigo)
    );
    this.vista.onCambiarFiltrosInventario(() => this.refrescarTablaInventario());
    this.vista.onCambiarFiltrosHistorial(() => this.refrescarTablaHistorial());
    this.vista.onCambiarPeriodoPanel(() => this.refrescarDashboard());
    this.vista.onSolicitarBorrarHistorial(() =>
      this.solicitarBorrarHistorial()
    );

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

  establecerUsuarioActual(usuario: mUsuario | null): void {
    this.usuarioActual = usuario;
    if (usuario) {
      this.vista.aplicarPermisos(usuario);
      this.refrescarVistas();
    }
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

  refrescarDashboard(): void {
    const periodo = this.vista.obtenerPeriodoPanel();
    const capitalInvertido = this.modelo.calcCapitalInvertidoInventario();
    const resumenStock = this.modelo.calcResumenStock();
    const alertas = this.modelo.obtenerAlertasStock();

    if (periodo === "hoy") {
      const hoy = this.modelo.obtenerFechaLocalHoy();
      const cierreHoy = this.modelo.generarCierreDiario(hoy);

      this.vista.renderizarDashboard(
        cierreHoy.gananciaBrutaUSD,
        cierreHoy.totalVentasUSD,
        cierreHoy.totalComprasUSD,
        capitalInvertido,
        resumenStock,
        this.modelo.tasaActualBCV,
        alertas,
        "hoy"
      );
      return;
    }

    this.vista.renderizarDashboard(
      this.modelo.calcGananciaTotalHistoricaUSD(),
      this.modelo.calcTotalVentasHistoricasUSD(),
      this.modelo.calcTotalComprasHistoricasUSD(),
      capitalInvertido,
      resumenStock,
      this.modelo.tasaActualBCV,
      alertas,
      "historico"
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
    this.refrescarDashboard();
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
    if (!this.usuarioActual?.puedeVerCostosYGanancias()) return;

    const cierre = this.modelo.generarCierreDiario(fecha);
    const exportador = new mExportadorCierreCSV({ cierre });
    this.ejecutarExportacion(
      exportador,
      `Cierre diario del ${cierre.fecha} exportado a CSV.`
    );
  }

  private exportarRespaldoJSON(): void {
    if (!this.usuarioActual?.puedeGestionarRespaldos()) return;

    const respaldo = this.modelo.crearObjetoRespaldo();
    const exportador = new mExportadorRespaldoJSON({ respaldo });
    this.ejecutarExportacion(
      exportador,
      `Respaldo completo generado (${respaldo.productos.length} artículos y ${respaldo.historialTransacciones.length} transacciones).`
    );
  }

  private solicitarRestauracionRespaldo(contenidoJSON: string): void {
    if (!this.usuarioActual?.puedeGestionarRespaldos()) return;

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

  private solicitarBorrarHistorial(): void {
    if (!this.usuarioActual?.puedeBorrarHistorial()) return;

    if (this.modelo.historialTransacciones.length === 0) {
      this.vista.mostrarNotificacion(
        "El historial de transacciones ya se encuentra vacío."
      );
      return;
    }

    this.vista.abrirConfirmacion(
      "Limpiar historial de transacciones",
      "¿Seguro que deseas borrar todas las transacciones registradas? Tu inventario actual no se modificará, las métricas volverán a $0.00 y el próximo registro iniciará en Ticket #1.",
      () => {
        const resultado = this.modelo.borrarHistorialTransacciones();
        this.refrescarVistas();
        this.vista.mostrarNotificacion(resultado.mensaje);
      },
      "Borrar historial"
    );
  }

  private solicitarEliminacion(codigo: string): void {
    if (!this.usuarioActual?.puedeGestionarProductos()) return;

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

    if (
      datos.tipoOperacion === "compra" &&
      !this.usuarioActual?.puedeRegistrarCompras()
    ) {
      this.vista.mostrarErrorTicket(
        "Tu rol de Cajero solo permite registrar ventas."
      );
      return;
    }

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

  private cambiarCantidadCarrito(indice: number, direccion: -1 | 1): void {
    this.vista.limpiarErrorTicket();
    const resultado = this.modelo.actualizarCantidadCarrito(indice, direccion);
    if (!resultado.ok && resultado.mensaje) {
      this.vista.mostrarErrorTicket(resultado.mensaje);
      return;
    }

    this.vista.renderizarCarrito(
      this.modelo.carritoActual,
      this.modelo.calcResumenCarrito(),
      this.modelo.tasaActualBCV
    );
  }

  private guardarTasaManual(tasa: number): void {
    if (Number.isNaN(tasa) || tasa <= 0) {
      this.vista.mostrarErrorTasaBCV(
        "Ingresa una tasa válida mayor a 0 (ej: 948.46)."
      );
      return;
    }

    this.modelo.tasaActualBCV = +tasa.toFixed(2);
    this.vista.actualizarTasaBCV(
      `Tasa BCV (manual): Bs ${this.modelo.tasaActualBCV.toFixed(2)}`,
      "ok"
    );
    this.vista.cerrarModalTasaBCV();
    this.refrescarVistas();
    this.vista.mostrarNotificacion(
      `Tasa BCV manual guardada: Bs ${this.modelo.tasaActualBCV.toFixed(2)}`
    );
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

  private async cargarTasaBCV(notificarResultado: boolean = false): Promise<void> {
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
      this.vista.cerrarModalTasaBCV();
      this.refrescarVistas();
      if (notificarResultado) {
        this.vista.mostrarNotificacion(
          `Tasa BCV actualizada: Bs ${this.modelo.tasaActualBCV.toFixed(2)}`
        );
      }
    } catch (error) {
      console.error("Error consultando DolarAPI:", error);
      if (this.modelo.tieneTasaBCV) {
        this.vista.actualizarTasaBCV(
          `Tasa BCV (offline): Bs ${this.modelo.tasaActualBCV.toFixed(2)}`,
          "offline"
        );
      } else {
        this.vista.actualizarTasaBCV("Tasa BCV sin conexión", "offline");
      }
      if (notificarResultado) {
        this.vista.mostrarErrorTasaBCV(
          "No se pudo consultar DolarAPI. Ingresa una tasa manual para continuar."
        );
      }
      this.refrescarVistas();
    }
  }
}