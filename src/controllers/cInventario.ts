import {
  iDatosAgregarTicket,
  iInventario,
} from "../interfaces/iInventario.js";
import { mInventario } from "../models/mInventario.js";

export class cInventario {
  private modelo: mInventario;
  private vista: iInventario;

  constructor(modelo: mInventario, vista: iInventario) {
    this.modelo = modelo;
    this.vista = vista;

    this.vista.onAgregarAlTicket((datos) => this.agregarAlTicket(datos));
    this.vista.onEliminarDelCarrito((indice) =>
      this.eliminarDelCarrito(indice)
    );
    this.vista.onProcesarTicket(() => this.procesarTicket());
    this.vista.onCancelarTicket(() => this.cancelarTicket());
  }

  iniciar(): void {
    this.refrescarVistas();
    void this.cargarTasaBCV();
  }

  notificar(mensaje: string): void {
    this.vista.mostrarNotificacion(mensaje);
  }

  refrescarVistas(): void {
    this.vista.renderizarTabla(
      this.modelo.listaProductos,
      this.modelo.tasaActualBCV,
      this.modelo.calcValorTotalInventario()
    );
    this.vista.renderizarSelectProductos(this.modelo.listaProductos);
    this.vista.renderizarCarrito(
      this.modelo.carritoActual,
      this.modelo.calcResumenCarrito(),
      this.modelo.tasaActualBCV
    );
    this.vista.renderizarHistorial(this.modelo.historialTransacciones);
    this.vista.renderizarDashboard(
      this.modelo.calcTotalVentasHistoricasUSD(),
      this.modelo.calcTotalComprasHistoricasUSD(),
      this.modelo.calcTotalArticulos(),
      this.modelo.tasaActualBCV,
      this.modelo.obtenerAlertasStock()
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