export class cInventario {
    modelo;
    vista;
    alSolicitarEdicion = null;
    constructor(modelo, vista) {
        this.modelo = modelo;
        this.vista = vista;
        this.vista.onAgregarAlTicket((datos) => this.agregarAlTicket(datos));
        this.vista.onEliminarDelCarrito((indice) => this.eliminarDelCarrito(indice));
        this.vista.onProcesarTicket(() => this.procesarTicket());
        this.vista.onCancelarTicket(() => this.cancelarTicket());
        this.vista.onEditarProducto((codigo) => {
            if (this.alSolicitarEdicion)
                this.alSolicitarEdicion(codigo);
        });
        this.vista.onSolicitarEliminarProducto((codigo) => this.solicitarEliminacion(codigo));
        this.vista.onCambiarFiltrosInventario(() => this.refrescarTablaInventario());
        this.vista.onCambiarFiltrosHistorial(() => this.refrescarTablaHistorial());
    }
    registrarEditorProducto(callback) {
        this.alSolicitarEdicion = callback;
    }
    iniciar() {
        this.refrescarVistas();
        void this.cargarTasaBCV();
    }
    notificar(mensaje) {
        this.vista.mostrarNotificacion(mensaje);
    }
    refrescarTablaInventario() {
        const filtros = this.vista.obtenerFiltrosInventario();
        const filtrados = this.modelo.filtrarProductos(filtros);
        this.vista.renderizarTabla(filtrados, this.modelo.listaProductos.length, this.modelo.tasaActualBCV, this.modelo.calcValorTotalInventario());
    }
    refrescarTablaHistorial() {
        const filtros = this.vista.obtenerFiltrosHistorial();
        const filtrados = this.modelo.filtrarHistorial(filtros);
        this.vista.renderizarHistorial(filtrados, this.modelo.historialTransacciones.length);
    }
    refrescarVistas() {
        this.refrescarTablaInventario();
        this.vista.renderizarSelectProductos(this.modelo.listaProductos);
        this.vista.renderizarCarrito(this.modelo.carritoActual, this.modelo.calcResumenCarrito(), this.modelo.tasaActualBCV);
        this.refrescarTablaHistorial();
        this.vista.renderizarDashboard(this.modelo.calcTotalVentasHistoricasUSD(), this.modelo.calcTotalComprasHistoricasUSD(), this.modelo.calcTotalArticulos(), this.modelo.tasaActualBCV, this.modelo.obtenerAlertasStock());
    }
    solicitarEliminacion(codigo) {
        const producto = this.modelo.buscarProducto(codigo);
        if (!producto)
            return;
        this.vista.abrirConfirmacion("Eliminar artículo", `¿Seguro que deseas eliminar "${producto.nombre}" del catálogo? Las transacciones históricas existentes se conservarán.`, () => {
            const resultado = this.modelo.eliminarProducto(codigo);
            this.refrescarVistas();
            this.vista.mostrarNotificacion(resultado.mensaje);
        });
    }
    agregarAlTicket(datos) {
        this.vista.limpiarErrorTicket();
        if (!datos.codigo) {
            this.vista.mostrarErrorTicket("Selecciona un artículo de la lista para agregarlo al ticket.");
            return;
        }
        const resultado = this.modelo.agregarAlCarrito(datos.codigo, datos.cantidad, datos.tipoOperacion);
        if (!resultado.ok && resultado.mensaje) {
            this.vista.mostrarErrorTicket(resultado.mensaje);
            return;
        }
        this.vista.renderizarCarrito(this.modelo.carritoActual, this.modelo.calcResumenCarrito(), this.modelo.tasaActualBCV);
        this.vista.reiniciarFormularioTicket();
    }
    eliminarDelCarrito(indice) {
        this.modelo.eliminarDelCarrito(indice);
        this.vista.renderizarCarrito(this.modelo.carritoActual, this.modelo.calcResumenCarrito(), this.modelo.tasaActualBCV);
    }
    procesarTicket() {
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
    cancelarTicket() {
        this.modelo.limpiarCarrito();
        this.vista.limpiarErrorTicket();
        this.vista.renderizarCarrito(this.modelo.carritoActual, this.modelo.calcResumenCarrito(), this.modelo.tasaActualBCV);
        this.vista.reiniciarFormularioTicket();
        this.vista.mostrarPantalla("historial");
    }
    async cargarTasaBCV() {
        try {
            this.vista.actualizarTasaBCV("Tasa BCV: Consultando...", "cargando");
            const respuesta = await fetch("https://ve.dolarapi.com/v1/dolares/oficial");
            if (!respuesta.ok)
                throw new Error(`HTTP ${respuesta.status}`);
            const datos = await respuesta.json();
            if (!datos.promedio)
                throw new Error("Respuesta sin tasa promedio");
            this.modelo.tasaActualBCV = datos.promedio;
            this.vista.actualizarTasaBCV(`Tasa BCV: Bs ${this.modelo.tasaActualBCV.toFixed(2)}`, "ok");
            this.refrescarVistas();
        }
        catch (error) {
            console.error("Error consultando DolarAPI:", error);
            this.vista.actualizarTasaBCV(`Tasa BCV (offline): Bs ${this.modelo.tasaActualBCV.toFixed(2)}`, "offline");
            this.refrescarVistas();
        }
    }
}
