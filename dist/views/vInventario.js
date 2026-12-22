export class vInventario {
    btnMenuPanel = document.getElementById("btn-menu-panel");
    btnMenuInventario = document.getElementById("btn-menu-inventario");
    btnMenuHistorial = document.getElementById("btn-menu-historial");
    btnMenuUsuarios = document.getElementById("btn-menu-usuarios");
    itemMenuUsuarios = document.getElementById("item-menu-usuarios");
    btnAbrirTicket = document.getElementById("btn-abrir-ticket");
    btnCancelarTicket = document.getElementById("btn-cancelar-ticket");
    btnAgregarAlTicket = document.getElementById("btn-agregar-al-ticket");
    btnProcesarTicket = document.getElementById("btn-procesar-ticket");
    btnBorrarHistorial = document.getElementById("btn-borrar-historial");
    btnNuevoProducto = document.getElementById("btn-nuevo-producto");
    pantallaPanel = document.getElementById("pantalla-panel");
    pantallaInventario = document.getElementById("pantalla-inventario");
    pantallaHistorial = document.getElementById("pantalla-historial");
    pantallaTicket = document.getElementById("pantalla-ticket");
    pantallaUsuarios = document.getElementById("pantalla-usuarios");
    tituloCabecera = document.getElementById("titulo-cabecera");
    notificacion = document.getElementById("notificacion-app");
    notificacionTexto = document.getElementById("notificacion-texto");
    btnCerrarNotificacion = document.getElementById("btn-cerrar-notificacion");
    errorTicket = document.getElementById("error-ticket");
    temporizadorAviso = null;
    filtroPanelPeriodo = document.getElementById("filtro-panel-periodo");
    filtroInvBuscar = document.getElementById("filtro-inv-buscar");
    filtroInvTipo = document.getElementById("filtro-inv-tipo");
    filtroInvFiscal = document.getElementById("filtro-inv-fiscal");
    filtroInvStock = document.getElementById("filtro-inv-stock");
    btnLimpiarFiltrosInv = document.getElementById("btn-limpiar-filtros-inv");
    filtroHistBuscar = document.getElementById("filtro-hist-buscar");
    filtroHistTipo = document.getElementById("filtro-hist-tipo");
    filtroHistFecha = document.getElementById("filtro-hist-fecha");
    btnLimpiarFiltrosHist = document.getElementById("btn-limpiar-filtros-hist");
    modalConfirmar = document.getElementById("modal-confirmar");
    tituloConfirmar = document.getElementById("titulo-modal-confirmar");
    textoConfirmar = document.getElementById("texto-modal-confirmar");
    btnCancelarConfirmar = document.getElementById("btn-cancelar-confirmar");
    btnAceptarConfirmar = document.getElementById("btn-aceptar-confirmar");
    callbackConfirmacion = null;
    focoPrevioConfirmar = null;
    modalCierre = document.getElementById("modal-cierre-diario");
    inputFechaCierre = document.getElementById("input-fecha-cierre");
    focoPrevioCierre = null;
    modalTasa = document.getElementById("modal-tasa-bcv");
    formTasa = document.getElementById("form-tasa-bcv");
    inputTasaManual = document.getElementById("input-tasa-manual");
    errorModalTasa = document.getElementById("error-modal-tasa");
    btnTasaBCV = document.getElementById("tasa-bcv");
    btnCerrarTasa = document.getElementById("btn-cerrar-tasa");
    btnReintentarTasa = document.getElementById("btn-reintentar-tasa");
    focoPrevioTasa = null;
    formAgregarTicket = document.getElementById("form-agregar-ticket");
    btnAbrirCierrePanel = document.getElementById("btn-abrir-cierre-panel");
    btnAbrirCierreHistorial = document.getElementById("btn-abrir-cierre-historial");
    btnCerrarCierre = document.getElementById("btn-cerrar-cierre");
    btnExportarCierreCSV = document.getElementById("btn-exportar-cierre-csv");
    btnExportarRespaldo = document.getElementById("btn-exportar-respaldo");
    btnImportarRespaldo = document.getElementById("btn-importar-respaldo");
    inputImportarRespaldo = document.getElementById("input-importar-respaldo");
    // Flags derivados polimórficamente de mUsuario
    puedeGestionarProd = true;
    puedeVerFinanzas = true;
    puedeComprar = true;
    puedeGestionarUsuarios = true;
    operadorActual = "Leiro";
    pantallaAHash = {
        panel: "#panel",
        inventario: "#inventario",
        historial: "#transacciones",
        ticket: "#nueva-transaccion",
        usuarios: "#usuarios",
    };
    hashAPantalla = {
        "#panel": "panel",
        "#inventario": "inventario",
        "#transacciones": "historial",
        "#nueva-transaccion": "ticket",
        "#usuarios": "usuarios",
    };
    constructor() {
        this.registrarNavegacion();
        this.registrarComportamientoFormularioTicket();
        this.registrarModalConfirmacion();
        this.registrarModalCierre();
        this.registrarModalTasa();
        this.configurarFiltrosMovil();
    }
    configurarFiltrosMovil() {
        if (window.matchMedia("(max-width: 768px)").matches) {
            document
                .querySelectorAll(".filtros-avanzados")
                .forEach((el) => el.removeAttribute("open"));
        }
    }
    obtenerFechaLocalHoy() {
        const hoy = new Date();
        const anio = hoy.getFullYear();
        const mes = String(hoy.getMonth() + 1).padStart(2, "0");
        const dia = String(hoy.getDate()).padStart(2, "0");
        return `${anio}-${mes}-${dia}`;
    }
    formatoNumero = new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
    formatearUSD(valor) {
        const signo = valor < 0 ? "-" : "";
        return `${signo}$${this.formatoNumero.format(Math.abs(valor))}`;
    }
    formatearBs(valor) {
        const signo = valor < 0 ? "-" : "";
        return `${signo}Bs ${this.formatoNumero.format(Math.abs(valor))}`;
    }
    formatearBsConTasa(valorUSD, tasaBCV) {
        if (!tasaBCV || tasaBCV <= 0)
            return "Bs —";
        return this.formatearBs(valorUSD * tasaBCV);
    }
    formatearTipoBadge(tipo) {
        if (tipo === "venta") {
            return { texto: "Venta", clase: "badge-neutro badge-exito" };
        }
        if (tipo === "mixta") {
            return { texto: "Mixta", clase: "badge-neutro badge-info" };
        }
        return { texto: "Compra", clase: "badge-neutro" };
    }
    formatearCantidadItem(cantidad, unidad) {
        if (unidad === "kg") {
            return `${cantidad.toFixed(2)} ${unidad}`;
        }
        return `${cantidad} ${unidad}`;
    }
    registrarNavegacion() {
        const manejarClick = (e, pantalla) => {
            e.preventDefault();
            this.mostrarPantalla(pantalla);
        };
        this.btnMenuPanel?.addEventListener("click", (e) => manejarClick(e, "panel"));
        this.btnMenuInventario?.addEventListener("click", (e) => manejarClick(e, "inventario"));
        this.btnMenuHistorial?.addEventListener("click", (e) => manejarClick(e, "historial"));
        this.btnMenuUsuarios?.addEventListener("click", (e) => manejarClick(e, "usuarios"));
        this.btnAbrirTicket?.addEventListener("click", () => this.mostrarPantalla("ticket"));
        this.btnCerrarNotificacion?.addEventListener("click", () => {
            if (this.notificacion)
                this.notificacion.hidden = true;
        });
        window.addEventListener("hashchange", () => {
            const destino = this.hashAPantalla[window.location.hash];
            if (destino) {
                this.mostrarPantalla(destino, false);
            }
        });
    }
    registrarModalConfirmacion() {
        this.btnCancelarConfirmar?.addEventListener("click", () => this.cerrarConfirmacion());
        this.btnAceptarConfirmar?.addEventListener("click", () => {
            const accion = this.callbackConfirmacion;
            this.cerrarConfirmacion();
            if (accion)
                accion();
        });
        this.modalConfirmar?.addEventListener("click", (e) => {
            if (e.target === this.modalConfirmar) {
                this.cerrarConfirmacion();
            }
        });
        this.modalConfirmar?.addEventListener("cancel", (e) => {
            e.preventDefault();
            this.cerrarConfirmacion();
        });
    }
    registrarModalCierre() {
        this.btnCerrarCierre?.addEventListener("click", () => this.cerrarCierreDiario());
        this.modalCierre?.addEventListener("click", (e) => {
            if (e.target === this.modalCierre) {
                this.cerrarCierreDiario();
            }
        });
        this.modalCierre?.addEventListener("cancel", (e) => {
            e.preventDefault();
            this.cerrarCierreDiario();
        });
        this.btnImportarRespaldo?.addEventListener("click", () => {
            this.inputImportarRespaldo?.click();
        });
    }
    registrarModalTasa() {
        this.btnCerrarTasa?.addEventListener("click", () => this.cerrarModalTasaBCV());
        this.modalTasa?.addEventListener("click", (e) => {
            if (e.target === this.modalTasa) {
                this.cerrarModalTasaBCV();
            }
        });
        this.modalTasa?.addEventListener("cancel", (e) => {
            e.preventDefault();
            this.cerrarModalTasaBCV();
        });
    }
    registrarComportamientoFormularioTicket() {
        const selectProducto = document.getElementById("select-producto-ticket");
        const inputCantidad = document.getElementById("input-cantidad-ticket");
        const selectTipo = document.getElementById("select-tipo-transaccion");
        const lblCantidad = document.getElementById("lbl-cantidad-ticket");
        selectProducto?.addEventListener("change", () => {
            const opcion = selectProducto.selectedOptions[0];
            const tipo = opcion?.dataset.tipo;
            if (!inputCantidad)
                return;
            if (tipo === "peso") {
                inputCantidad.step = "0.05";
                inputCantidad.min = "0.05";
                inputCantidad.value = "0.50";
            }
            else {
                inputCantidad.step = "1";
                inputCantidad.min = "1";
                inputCantidad.value = "1";
            }
            this.limpiarErrorTicket();
        });
        selectTipo?.addEventListener("change", () => {
            if (!lblCantidad)
                return;
            lblCantidad.textContent =
                selectTipo.value === "compra"
                    ? "Cantidad a comprar"
                    : "Cantidad a vender";
            this.limpiarErrorTicket();
        });
    }
    escaparHtml(texto) {
        return texto
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }
    establecerFechaDispositivo() {
        const campoFecha = document.getElementById("fecha-actual");
        if (!campoFecha)
            return;
        campoFecha.value = this.obtenerFechaLocalHoy();
    }
    aplicarPermisos(usuario) {
        this.puedeGestionarProd = usuario.puedeGestionarProductos();
        this.puedeVerFinanzas = usuario.puedeVerCostosYGanancias();
        this.puedeComprar = usuario.puedeRegistrarCompras();
        this.puedeGestionarUsuarios = usuario.puedeGestionarUsuarios();
        this.operadorActual = usuario.nombre;
        if (this.itemMenuUsuarios) {
            this.itemMenuUsuarios.hidden = !usuario.puedeGestionarUsuarios();
        }
        if (this.btnNuevoProducto) {
            this.btnNuevoProducto.hidden = !this.puedeGestionarProd;
        }
        if (this.btnExportarRespaldo) {
            this.btnExportarRespaldo.hidden = !usuario.puedeGestionarRespaldos();
        }
        if (this.btnImportarRespaldo) {
            this.btnImportarRespaldo.hidden = !usuario.puedeGestionarRespaldos();
        }
        if (this.btnBorrarHistorial) {
            this.btnBorrarHistorial.hidden = !usuario.puedeBorrarHistorial();
        }
        document
            .querySelectorAll("[data-solo-finanzas='true']")
            .forEach((el) => {
            el.hidden = !this.puedeVerFinanzas;
        });
        document
            .querySelectorAll("[data-solo-gestion='true']")
            .forEach((el) => {
            el.hidden = !this.puedeGestionarProd;
        });
        // Mantener jerarquía dominante (40px) en Ventas cuando el usuario es Cajero
        const cardDashVentas = document.getElementById("card-dash-ventas");
        const dashVentasEl = document.getElementById("dash-ventas");
        if (cardDashVentas && dashVentasEl) {
            cardDashVentas.classList.toggle("card-dashboard--principal", !this.puedeVerFinanzas);
            dashVentasEl.classList.toggle("kpi-dominante", !this.puedeVerFinanzas);
            dashVentasEl.classList.toggle("kpi-secundario", this.puedeVerFinanzas);
        }
        const cardCierreVentas = document.getElementById("cierre-card-ventas");
        const cierreVentasEl = document.getElementById("cierre-ventas-usd");
        if (cardCierreVentas && cierreVentasEl) {
            cardCierreVentas.classList.toggle("cierre-metrica--principal", !this.puedeVerFinanzas);
            cierreVentasEl.classList.toggle("kpi-dominante", !this.puedeVerFinanzas);
            cierreVentasEl.classList.toggle("kpi-secundario", this.puedeVerFinanzas);
        }
        // Restringir opción Compra en ticket si es Cajero
        const selectTipo = document.getElementById("select-tipo-transaccion");
        if (selectTipo) {
            const opcionCompra = selectTipo.querySelector('option[value="compra"]');
            if (opcionCompra) {
                opcionCompra.hidden = !this.puedeComprar;
                opcionCompra.disabled = !this.puedeComprar;
            }
            if (!this.puedeComprar) {
                selectTipo.value = "venta";
            }
        }
        // Operador actual en el ticket
        const inputUsuario = document.getElementById("input-usuario");
        if (inputUsuario) {
            inputUsuario.value = this.operadorActual;
        }
        const destinoHash = this.hashAPantalla[window.location.hash];
        if (destinoHash) {
            this.mostrarPantalla(destinoHash, false);
        }
        else if (!usuario.puedeGestionarUsuarios() &&
            this.pantallaUsuarios &&
            !this.pantallaUsuarios.hidden) {
            this.mostrarPantalla("inventario");
        }
    }
    obtenerEncabezadoTicket() {
        const inputCliente = document.getElementById("input-cliente");
        const inputUsuario = document.getElementById("input-usuario");
        const campoFecha = document.getElementById("fecha-actual");
        return {
            contraparte: inputCliente?.value.trim() || "Mostrador",
            usuario: inputUsuario?.value.trim() || this.operadorActual,
            fecha: campoFecha?.value || this.obtenerFechaLocalHoy(),
        };
    }
    obtenerPeriodoPanel() {
        return this.filtroPanelPeriodo?.value === "historico" ? "historico" : "hoy";
    }
    obtenerFiltrosInventario() {
        return {
            texto: this.filtroInvBuscar?.value ?? "",
            tipo: (this.filtroInvTipo?.value ?? "todos"),
            fiscal: (this.filtroInvFiscal?.value ?? "todos"),
            stock: (this.filtroInvStock?.value ?? "todos"),
        };
    }
    obtenerFiltrosHistorial() {
        return {
            texto: this.filtroHistBuscar?.value ?? "",
            tipo: (this.filtroHistTipo?.value ?? "todos"),
            fecha: this.filtroHistFecha?.value ?? "",
        };
    }
    mostrarPantalla(pantalla, sincronizarHash = true) {
        if (pantalla === "usuarios" && !this.puedeGestionarUsuarios) {
            pantalla = "inventario";
        }
        const pantallas = {
            panel: this.pantallaPanel,
            inventario: this.pantallaInventario,
            historial: this.pantallaHistorial,
            ticket: this.pantallaTicket,
            usuarios: this.pantallaUsuarios,
        };
        const titulos = {
            panel: "Panel principal",
            inventario: "Inventario",
            historial: "Transacciones",
            ticket: "Transacciones / Nueva transacción",
            usuarios: "Usuarios",
        };
        const botones = {
            panel: this.btnMenuPanel,
            inventario: this.btnMenuInventario,
            historial: this.btnMenuHistorial,
            ticket: this.btnMenuHistorial,
            usuarios: this.btnMenuUsuarios,
        };
        Object.values(pantallas).forEach((el) => {
            if (el)
                el.hidden = true;
        });
        [
            this.btnMenuPanel,
            this.btnMenuInventario,
            this.btnMenuHistorial,
            this.btnMenuUsuarios,
        ].forEach((btn) => {
            btn?.classList.remove("activo");
            btn?.removeAttribute("aria-current");
        });
        const actual = pantallas[pantalla];
        if (actual)
            actual.hidden = false;
        if (this.tituloCabecera)
            this.tituloCabecera.textContent = titulos[pantalla];
        const botonActivo = botones[pantalla];
        if (botonActivo) {
            botonActivo.classList.add("activo");
            botonActivo.setAttribute("aria-current", "page");
        }
        if (pantalla === "ticket") {
            this.establecerFechaDispositivo();
            this.limpiarErrorTicket();
        }
        if (sincronizarHash) {
            const hashObjetivo = this.pantallaAHash[pantalla];
            if (window.location.hash !== hashObjetivo) {
                window.location.hash = hashObjetivo;
            }
        }
    }
    actualizarTasaBCV(texto, estado) {
        const contenedor = document.getElementById("tasa-bcv");
        const etiquetaTexto = document.getElementById("tasa-bcv-texto");
        if (etiquetaTexto)
            etiquetaTexto.textContent = texto;
        if (!contenedor)
            return;
        contenedor.classList.toggle("is-loading", estado === "cargando");
        contenedor.classList.toggle("is-offline", estado === "offline");
        contenedor.setAttribute("aria-busy", String(estado === "cargando"));
    }
    renderizarTabla(productosVisibles, totalCatalogo, tasaBCV, capitalInvertidoUSD, valorVentaUSD) {
        const cuerpoTabla = document.getElementById("cuerpo-tabla-inventario");
        const lblResultados = document.getElementById("lbl-inv-resultados");
        if (!cuerpoTabla)
            return;
        const colspan = 4 + (this.puedeVerFinanzas ? 3 : 0) + (this.puedeGestionarProd ? 1 : 0);
        if (lblResultados) {
            lblResultados.textContent =
                totalCatalogo === 0
                    ? ""
                    : `Mostrando ${productosVisibles.length} de ${totalCatalogo} artículos`;
        }
        if (totalCatalogo === 0) {
            cuerpoTabla.innerHTML = `
        <tr>
          <td colspan="${colspan}" class="celda-vacia">
            No hay artículos registrados en el inventario
          </td>
        </tr>
      `;
        }
        else if (productosVisibles.length === 0) {
            cuerpoTabla.innerHTML = `
        <tr>
          <td colspan="${colspan}" class="celda-vacia">
            Ningún artículo coincide con los filtros seleccionados
          </td>
        </tr>
      `;
        }
        else {
            cuerpoTabla.innerHTML = productosVisibles
                .map((prod) => {
                const ventaBs = prod.calcPrecioVentaBs(tasaBCV);
                const gananciaUnit = prod.calcGananciaUnitariaUSD();
                const porcentaje = prod.calcPorcentajeGanancia();
                const costoStock = prod.calcCostoStockUSD();
                const claseBadgeStock = prod.cantidad <= 0
                    ? "badge-neutro badge-peligro"
                    : prod.tieneStockBajo()
                        ? "badge-neutro badge-aviso"
                        : "badge-neutro";
                const etiquetaStock = prod.cantidad <= 0
                    ? "Agotado"
                    : prod.tieneStockBajo()
                        ? `${prod.formatearCantidad()} · Bajo`
                        : prod.formatearCantidad();
                const nombreEsc = this.escaparHtml(prod.nombre);
                const codigoEsc = this.escaparHtml(prod.codigo);
                const etiquetaMargen = prod.precioCompraUSD > 0
                    ? `${porcentaje > 0 ? "+" : ""}${porcentaje.toFixed(1)}%`
                    : "Sin costo";
                const claseMargen = prod.precioCompraUSD <= 0
                    ? "detalle-secundario"
                    : gananciaUnit > 0
                        ? "detalle-secundario texto-positivo"
                        : gananciaUnit < 0
                            ? "detalle-secundario texto-negativo"
                            : "detalle-secundario";
                const claseGanancia = gananciaUnit < 0 ? " class=\"texto-negativo\"" : "";
                const celdaCosto = this.puedeVerFinanzas
                    ? `<td class="celda-numero">${this.formatearUSD(prod.precioCompraUSD)} / ${prod.unidadMedida()}</td>`
                    : "";
                const celdasGananciaYCapital = this.puedeVerFinanzas
                    ? `
              <td class="celda-numero">
                <strong${claseGanancia}>${this.formatearUSD(gananciaUnit)}</strong>
                <span class="${claseMargen}">${etiquetaMargen}</span>
              </td>
              <td class="celda-numero">
                <strong>${this.formatearUSD(costoStock)}</strong>
                <span class="detalle-secundario">Venta: ${this.formatearUSD(prod.calcValorVentaStockUSD())}</span>
              </td>
            `
                    : "";
                const celdaAcciones = this.puedeGestionarProd
                    ? `
              <td class="celda-numero">
                <div class="acciones-fila">
                  <button type="button" class="btn btn-texto" data-editar-codigo="${codigoEsc}" aria-label="Editar ${nombreEsc}">
                    Editar
                  </button>
                  <button type="button" class="btn btn-texto btn-peligro-texto" data-eliminar-codigo="${codigoEsc}" aria-label="Eliminar ${nombreEsc}">
                    Eliminar
                  </button>
                </div>
              </td>
            `
                    : "";
                return `
            <tr>
              <td>
                <strong>${nombreEsc}</strong>
                <span class="detalle-secundario">${prod.tipo() === "peso" ? "Granel (kg)" : "Unidad"}</span>
              </td>
              <td><span class="badge-neutro">${prod.etiquetaFiscal()}</span></td>
              <td class="celda-numero">
                <span class="${claseBadgeStock}">${etiquetaStock}</span>
              </td>
              ${celdaCosto}
              <td class="celda-numero">
                <strong>${this.formatearUSD(prod.precioVentaUSD)} / ${prod.unidadMedida()}</strong>
                <span class="detalle-secundario">${tasaBCV > 0 ? this.formatearBs(ventaBs) : "Bs —"}</span>
              </td>
              ${celdasGananciaYCapital}
              ${celdaAcciones}
            </tr>
          `;
            })
                .join("");
        }
        const lblTipos = document.getElementById("lbl-inv-tipos");
        const lblCosto = document.getElementById("lbl-inv-costo");
        const lblActivos = document.getElementById("lbl-inv-activos");
        if (lblTipos)
            lblTipos.textContent = String(totalCatalogo);
        if (lblCosto)
            lblCosto.textContent = this.formatearUSD(capitalInvertidoUSD);
        if (lblActivos)
            lblActivos.textContent = this.formatearUSD(valorVentaUSD);
    }
    renderizarSelectProductos(productos) {
        const selectProducto = document.getElementById("select-producto-ticket");
        if (!selectProducto)
            return;
        selectProducto.innerHTML = '<option value="">Seleccionar producto</option>';
        for (const prod of productos) {
            const opcion = document.createElement("option");
            opcion.value = prod.codigo;
            opcion.dataset.tipo = prod.tipo();
            const etiquetaStock = prod.cantidad > 0
                ? `Stock: ${prod.formatearCantidad()}`
                : this.puedeComprar
                    ? "Agotado (solo compra)"
                    : "Agotado";
            const textoPrecios = this.puedeVerFinanzas
                ? `Costo: ${this.formatearUSD(prod.precioCompraUSD)} · Venta: ${this.formatearUSD(prod.precioVentaUSD)}/${prod.unidadMedida()}`
                : `${this.formatearUSD(prod.precioVentaUSD)}/${prod.unidadMedida()}`;
            opcion.text = `${prod.nombre} (${etiquetaStock}) — ${textoPrecios} [${prod.etiquetaFiscal()}]`;
            selectProducto.appendChild(opcion);
        }
    }
    renderizarCarrito(carrito, resumen, tasaBCV) {
        const cuerpoTicket = document.getElementById("cuerpo-tabla-ticket");
        if (!cuerpoTicket)
            return;
        if (carrito.length === 0) {
            cuerpoTicket.innerHTML = `
        <tr>
          <td colspan="7" class="celda-vacia">
            La lista está vacía. Selecciona un producto para comenzar
          </td>
        </tr>
      `;
        }
        else {
            cuerpoTicket.innerHTML = carrito
                .map((item, indice) => {
                const badge = this.formatearTipoBadge(item.tipoOperacion);
                const etiquetaPrecio = item.tipoOperacion === "compra" ? "Costo" : "Público";
                const nombreEsc = this.escaparHtml(item.nombre);
                return `
            <tr>
              <td>
                <strong>${nombreEsc}</strong>
                <span class="detalle-secundario">${item.esExentoIVA ? "Exento" : "IVA 16%"}</span>
              </td>
              <td><span class="${badge.clase}">${badge.texto}</span></td>
              <td class="celda-numero">
                <div class="control-cantidad">
                  <button type="button" class="btn btn-texto btn-cantidad" data-cantidad-indice="${indice}" data-cantidad-dir="-1" aria-label="Disminuir cantidad de ${nombreEsc}">−</button>
                  <span class="cantidad-valor">${this.formatearCantidadItem(item.cantidad, item.unidad)}</span>
                  <button type="button" class="btn btn-texto btn-cantidad" data-cantidad-indice="${indice}" data-cantidad-dir="1" aria-label="Aumentar cantidad de ${nombreEsc}">+</button>
                </div>
              </td>
              <td class="celda-numero">
                ${this.formatearUSD(item.precioUSD)}
                <span class="detalle-secundario">${etiquetaPrecio}</span>
              </td>
              <td class="celda-numero">${this.formatearUSD(item.ivaUSD)}</td>
              <td class="celda-numero"><strong>${this.formatearUSD(item.totalUSD)}</strong></td>
              <td class="celda-numero">
                <button type="button" class="btn btn-texto" data-eliminar-indice="${indice}" aria-label="Quitar ${nombreEsc} del ticket">
                  Quitar
                </button>
              </td>
            </tr>
          `;
            })
                .join("");
        }
        const lblTotalArticulos = document.getElementById("lbl-total-articulos");
        const lblSubtotalUsd = document.getElementById("lbl-subtotal-usd");
        const lblIvaUsd = document.getElementById("lbl-iva-usd");
        const lblGananciaTicket = document.getElementById("lbl-ganancia-ticket");
        const lblTotalFinal = document.getElementById("lbl-total-final");
        if (lblTotalArticulos) {
            lblTotalArticulos.textContent = String(resumen.totalArticulos);
        }
        if (lblSubtotalUsd) {
            lblSubtotalUsd.textContent = this.formatearUSD(resumen.subtotalUSD);
        }
        if (lblIvaUsd) {
            lblIvaUsd.textContent = this.formatearUSD(resumen.ivaUSD);
        }
        if (lblGananciaTicket) {
            lblGananciaTicket.textContent = this.formatearUSD(resumen.gananciaUSD);
        }
        if (lblTotalFinal) {
            lblTotalFinal.innerHTML = `${this.formatearUSD(resumen.totalUSD)}<span class="detalle-secundario">${this.formatearBsConTasa(resumen.totalUSD, tasaBCV)}</span>`;
        }
    }
    renderizarHistorial(historialVisible, totalHistorial) {
        const cuerpoHistorial = document.getElementById("cuerpo-tabla-historial");
        const lblResultados = document.getElementById("lbl-hist-resultados");
        if (!cuerpoHistorial)
            return;
        const colspan = this.puedeVerFinanzas ? 7 : 6;
        if (lblResultados) {
            lblResultados.textContent =
                totalHistorial === 0
                    ? ""
                    : `Mostrando ${historialVisible.length} de ${totalHistorial} movimientos`;
        }
        if (totalHistorial === 0) {
            cuerpoHistorial.innerHTML = `
        <tr>
          <td colspan="${colspan}" class="celda-vacia">
            No hay transacciones registradas todavía
          </td>
        </tr>
      `;
            return;
        }
        if (historialVisible.length === 0) {
            cuerpoHistorial.innerHTML = `
        <tr>
          <td colspan="${colspan}" class="celda-vacia">
            Ninguna transacción coincide con los filtros aplicados
          </td>
        </tr>
      `;
            return;
        }
        const filas = [];
        for (let i = historialVisible.length - 1; i >= 0; i--) {
            const tx = historialVisible[i];
            const badge = this.formatearTipoBadge(tx.tipo());
            const gananciaTx = tx.impactoGananciaUSD();
            const claseGanancia = gananciaTx > 0
                ? "celda-numero texto-positivo"
                : gananciaTx < 0
                    ? "celda-numero texto-negativo"
                    : "celda-numero";
            const detalleHtml = tx.detalle.length > 0
                ? tx.detalle.map((d) => this.escaparHtml(d)).join("<br>")
                : "Sin detalle";
            const celdaGanancia = this.puedeVerFinanzas
                ? `<td class="${claseGanancia}">${this.formatearUSD(gananciaTx)}</td>`
                : "";
            filas.push(`
        <tr>
          <td class="celda-ticket"><strong>${this.escaparHtml(tx.ticket)}</strong></td>
          <td class="celda-fecha">${this.escaparHtml(tx.fecha)}</td>
          <td>
            ${this.escaparHtml(tx.contraparte)}
            <span class="detalle-secundario">Operador: ${this.escaparHtml(tx.usuario)}</span>
          </td>
          <td>
            <span class="${badge.clase}">${badge.texto}</span>
            <span class="detalle-secundario">${detalleHtml}</span>
          </td>
          <td class="celda-numero">${this.formatearUSD(tx.ivaUSD)}</td>
          ${celdaGanancia}
          <td class="celda-numero"><strong>${this.formatearUSD(tx.totalUSD)}</strong></td>
        </tr>
      `);
        }
        cuerpoHistorial.innerHTML = filas.join("");
    }
    renderizarDashboard(gananciaUSD, totalVentasUSD, totalComprasUSD, capitalInvertidoUSD, resumenStock, tasaBCV, alertas, periodo) {
        const lblGanancia = document.getElementById("lbl-dash-ganancia");
        const lblVentas = document.getElementById("lbl-dash-ventas");
        const lblCompras = document.getElementById("lbl-dash-compras");
        const esHoy = periodo === "hoy";
        if (lblGanancia) {
            lblGanancia.textContent = esHoy
                ? "Ganancia bruta de hoy"
                : "Ganancia bruta histórica";
        }
        if (lblVentas) {
            lblVentas.textContent = esHoy
                ? "Ventas de hoy"
                : "Ventas históricas";
        }
        if (lblCompras) {
            lblCompras.textContent = esHoy
                ? "Compras de hoy"
                : "Compras históricas";
        }
        const dashGanancia = document.getElementById("dash-ganancia");
        const dashGananciaBs = document.getElementById("dash-ganancia-bs");
        const dashVentas = document.getElementById("dash-ventas");
        const dashVentasBs = document.getElementById("dash-ventas-bs");
        const dashCapital = document.getElementById("dash-capital");
        const dashCompras = document.getElementById("dash-compras");
        const dashStock = document.getElementById("dash-stock");
        const dashStockDetalle = document.getElementById("dash-stock-detalle");
        const dashAlertas = document.getElementById("dash-alertas");
        if (dashGanancia) {
            dashGanancia.textContent = this.formatearUSD(gananciaUSD);
            dashGanancia.classList.toggle("texto-negativo", gananciaUSD < 0);
        }
        if (dashGananciaBs) {
            dashGananciaBs.textContent = `${this.formatearBsConTasa(gananciaUSD, tasaBCV)} · sin IVA`;
        }
        if (dashVentas)
            dashVentas.textContent = this.formatearUSD(totalVentasUSD);
        if (dashVentasBs) {
            dashVentasBs.textContent = this.formatearBsConTasa(totalVentasUSD, tasaBCV);
        }
        if (dashCapital) {
            dashCapital.textContent = this.formatearUSD(capitalInvertidoUSD);
        }
        if (dashCompras) {
            dashCompras.textContent = this.formatearUSD(totalComprasUSD);
        }
        if (dashStock) {
            dashStock.textContent = `${resumenStock.articulosDisponibles} / ${resumenStock.totalArticulosCatalogo}`;
        }
        if (dashStockDetalle) {
            if (resumenStock.totalArticulosCatalogo === 0) {
                dashStockDetalle.textContent = "Sin artículos registrados";
            }
            else {
                const partes = [];
                if (resumenStock.totalUnidades > 0) {
                    partes.push(`${resumenStock.totalUnidades} und`);
                }
                if (resumenStock.totalKilogramos > 0) {
                    partes.push(`${resumenStock.totalKilogramos.toFixed(2)} kg`);
                }
                if (resumenStock.articulosAgotados > 0) {
                    partes.push(`${resumenStock.articulosAgotados} ${resumenStock.articulosAgotados === 1 ? "agotado" : "agotados"}`);
                }
                dashStockDetalle.textContent =
                    partes.length > 0 ? partes.join(" · ") : "Todo el catálogo agotado";
            }
        }
        if (dashAlertas) {
            if (alertas.length === 0) {
                dashAlertas.innerHTML =
                    '<li class="sin-alertas">Todo el inventario está sobre el umbral mínimo</li>';
            }
            else {
                dashAlertas.innerHTML = alertas
                    .map((prod) => {
                    const agotado = prod.cantidad <= 0;
                    const clase = agotado
                        ? "badge-neutro badge-peligro"
                        : "badge-neutro badge-aviso";
                    const etiqueta = agotado
                        ? "Agotado"
                        : `Quedan ${prod.formatearCantidad()}`;
                    return `
              <li>
                <span>${this.escaparHtml(prod.nombre)}</span>
                <span class="${clase}">${etiqueta}</span>
              </li>
            `;
                })
                    .join("");
            }
        }
    }
    abrirCierreDiario(cierre) {
        this.renderizarCierreDiario(cierre);
        if (this.modalCierre && !this.modalCierre.open) {
            this.focoPrevioCierre = document.activeElement;
            this.modalCierre.showModal();
            this.btnCerrarCierre?.focus();
        }
    }
    renderizarCierreDiario(cierre) {
        if (this.inputFechaCierre)
            this.inputFechaCierre.value = cierre.fecha;
        const colspan = this.puedeVerFinanzas ? 5 : 4;
        const tasaEl = document.getElementById("cierre-tasa-bcv");
        const ticketsEl = document.getElementById("cierre-tickets");
        const ventasUsdEl = document.getElementById("cierre-ventas-usd");
        const ventasBsEl = document.getElementById("cierre-ventas-bs");
        const gananciaUsdEl = document.getElementById("cierre-ganancia-usd");
        const gananciaBsEl = document.getElementById("cierre-ganancia-bs");
        const ivaEl = document.getElementById("cierre-iva-usd");
        const comprasEl = document.getElementById("cierre-compras-usd");
        const balanceUsdEl = document.getElementById("cierre-balance-usd");
        const balanceBsEl = document.getElementById("cierre-balance-bs");
        const cuerpoCierre = document.getElementById("cuerpo-tabla-cierre");
        if (tasaEl) {
            tasaEl.textContent =
                cierre.tasaBCV > 0
                    ? `Tasa BCV aplicada: ${this.formatearBs(cierre.tasaBCV)}`
                    : "Tasa BCV aplicada: sin sincronizar";
        }
        if (ticketsEl) {
            if (cierre.cantidadTickets === 0) {
                ticketsEl.textContent = "0 tickets procesados";
            }
            else {
                const partes = [];
                if (cierre.cantidadVentas > 0) {
                    partes.push(`${cierre.cantidadVentas} ${cierre.cantidadVentas === 1 ? "venta" : "ventas"}`);
                }
                if (cierre.cantidadCompras > 0) {
                    partes.push(`${cierre.cantidadCompras} ${cierre.cantidadCompras === 1 ? "compra" : "compras"}`);
                }
                if (cierre.cantidadMixtas > 0) {
                    partes.push(`${cierre.cantidadMixtas} ${cierre.cantidadMixtas === 1 ? "mixta" : "mixtas"}`);
                }
                ticketsEl.textContent = `${cierre.cantidadTickets} ${cierre.cantidadTickets === 1 ? "ticket" : "tickets"} · ${partes.join(", ")}`;
            }
        }
        if (ventasUsdEl) {
            ventasUsdEl.textContent = this.formatearUSD(cierre.totalVentasUSD);
        }
        if (ventasBsEl) {
            ventasBsEl.textContent =
                cierre.tasaBCV > 0 ? this.formatearBs(cierre.totalVentasBs) : "Bs —";
        }
        if (gananciaUsdEl) {
            gananciaUsdEl.textContent = this.formatearUSD(cierre.gananciaBrutaUSD);
            gananciaUsdEl.classList.toggle("texto-negativo", cierre.gananciaBrutaUSD < 0);
        }
        if (gananciaBsEl) {
            gananciaBsEl.textContent =
                cierre.tasaBCV > 0 ? this.formatearBs(cierre.gananciaBrutaBs) : "Bs —";
        }
        if (ivaEl)
            ivaEl.textContent = this.formatearUSD(cierre.ivaRecaudadoUSD);
        if (comprasEl) {
            comprasEl.textContent = this.formatearUSD(cierre.totalComprasUSD);
        }
        if (balanceUsdEl) {
            balanceUsdEl.textContent = this.formatearUSD(cierre.balanceNetoUSD);
            balanceUsdEl.classList.toggle("texto-negativo", cierre.balanceNetoUSD < 0);
            balanceUsdEl.classList.toggle("texto-positivo", cierre.balanceNetoUSD > 0);
        }
        if (balanceBsEl) {
            balanceBsEl.textContent =
                cierre.tasaBCV > 0 ? this.formatearBs(cierre.balanceNetoBs) : "Bs —";
        }
        if (!cuerpoCierre)
            return;
        if (cierre.transacciones.length === 0) {
            cuerpoCierre.innerHTML = `
        <tr>
          <td colspan="${colspan}" class="celda-vacia">
            No se registraron movimientos en la fecha ${this.escaparHtml(cierre.fecha)}
          </td>
        </tr>
      `;
            return;
        }
        cuerpoCierre.innerHTML = cierre.transacciones
            .map((tx) => {
            const badge = this.formatearTipoBadge(tx.tipo());
            const gananciaTx = tx.impactoGananciaUSD();
            const claseGanancia = gananciaTx > 0
                ? "celda-numero texto-positivo"
                : gananciaTx < 0
                    ? "celda-numero texto-negativo"
                    : "celda-numero";
            const celdaGanancia = this.puedeVerFinanzas
                ? `<td class="${claseGanancia}">${this.formatearUSD(gananciaTx)}</td>`
                : "";
            return `
          <tr>
            <td class="celda-ticket"><strong>${this.escaparHtml(tx.ticket)}</strong></td>
            <td><span class="${badge.clase}">${badge.texto}</span></td>
            <td>${this.escaparHtml(tx.contraparte)}</td>
            ${celdaGanancia}
            <td class="celda-numero"><strong>${this.formatearUSD(tx.totalUSD)}</strong></td>
          </tr>
        `;
        })
            .join("");
    }
    cerrarCierreDiario() {
        if (this.modalCierre?.open) {
            this.modalCierre.close();
        }
        this.focoPrevioCierre?.focus();
        this.focoPrevioCierre = null;
    }
    abrirModalTasaBCV(tasaActual, tieneTasa) {
        if (this.errorModalTasa) {
            this.errorModalTasa.textContent = "";
            this.errorModalTasa.hidden = true;
        }
        if (this.inputTasaManual) {
            this.inputTasaManual.value =
                tieneTasa && tasaActual > 0 ? tasaActual.toFixed(2) : "";
        }
        if (this.modalTasa && !this.modalTasa.open) {
            this.focoPrevioTasa = document.activeElement;
            this.modalTasa.showModal();
            this.inputTasaManual?.focus();
        }
    }
    cerrarModalTasaBCV() {
        if (this.modalTasa?.open) {
            this.modalTasa.close();
        }
        if (this.errorModalTasa) {
            this.errorModalTasa.textContent = "";
            this.errorModalTasa.hidden = true;
        }
        this.focoPrevioTasa?.focus();
        this.focoPrevioTasa = null;
    }
    mostrarErrorTasaBCV(mensaje) {
        if (!this.errorModalTasa)
            return;
        this.errorModalTasa.textContent = mensaje;
        this.errorModalTasa.hidden = false;
    }
    descargarArchivo(archivo) {
        const blob = new Blob([archivo.contenido], { type: archivo.mimeType });
        const url = URL.createObjectURL(blob);
        const enlace = document.createElement("a");
        enlace.href = url;
        enlace.download = archivo.nombreArchivo;
        document.body.appendChild(enlace);
        enlace.click();
        document.body.removeChild(enlace);
        URL.revokeObjectURL(url);
    }
    reiniciarFormularioTicket() {
        const selectProducto = document.getElementById("select-producto-ticket");
        const inputCantidad = document.getElementById("input-cantidad-ticket");
        const selectTipo = document.getElementById("select-tipo-transaccion");
        const lblCantidad = document.getElementById("lbl-cantidad-ticket");
        if (selectProducto)
            selectProducto.value = "";
        if (inputCantidad) {
            inputCantidad.step = "1";
            inputCantidad.min = "1";
            inputCantidad.value = "1";
        }
        if (selectTipo)
            selectTipo.value = "venta";
        if (lblCantidad)
            lblCantidad.textContent = "Cantidad a vender";
    }
    establecerProcesandoTicket(procesando) {
        if (!this.btnProcesarTicket)
            return;
        this.btnProcesarTicket.disabled = procesando;
        this.btnProcesarTicket.textContent = procesando
            ? "Procesando..."
            : "Procesar";
    }
    mostrarErrorTicket(mensaje) {
        if (!this.errorTicket)
            return;
        this.errorTicket.textContent = mensaje;
        this.errorTicket.hidden = false;
    }
    limpiarErrorTicket() {
        if (!this.errorTicket)
            return;
        this.errorTicket.textContent = "";
        this.errorTicket.hidden = true;
    }
    mostrarNotificacion(mensaje) {
        if (!this.notificacion || !this.notificacionTexto)
            return;
        this.notificacionTexto.textContent = mensaje;
        this.notificacion.hidden = false;
        if (this.temporizadorAviso !== null) {
            window.clearTimeout(this.temporizadorAviso);
        }
        this.temporizadorAviso = window.setTimeout(() => {
            if (this.notificacion)
                this.notificacion.hidden = true;
        }, 5000);
    }
    abrirConfirmacion(titulo, mensaje, alConfirmar, textoBotonAceptar = "Eliminar") {
        this.callbackConfirmacion = alConfirmar;
        if (this.tituloConfirmar)
            this.tituloConfirmar.textContent = titulo;
        if (this.textoConfirmar)
            this.textoConfirmar.textContent = mensaje;
        if (this.btnAceptarConfirmar) {
            this.btnAceptarConfirmar.textContent = textoBotonAceptar;
        }
        if (this.modalConfirmar && !this.modalConfirmar.open) {
            this.focoPrevioConfirmar = document.activeElement;
            this.modalConfirmar.showModal();
            this.btnCancelarConfirmar?.focus();
        }
    }
    cerrarConfirmacion() {
        if (this.modalConfirmar?.open) {
            this.modalConfirmar.close();
        }
        this.callbackConfirmacion = null;
        this.focoPrevioConfirmar?.focus();
        this.focoPrevioConfirmar = null;
    }
    onAgregarAlTicket(callback) {
        const manejar = (e) => {
            e.preventDefault();
            const selectProducto = document.getElementById("select-producto-ticket");
            const inputCantidad = document.getElementById("input-cantidad-ticket");
            const selectTipo = document.getElementById("select-tipo-transaccion");
            if (!selectProducto || !inputCantidad || !selectTipo)
                return;
            const tipoOperacion = selectTipo.value === "compra" && this.puedeComprar ? "compra" : "venta";
            callback({
                codigo: selectProducto.value,
                cantidad: parseFloat(inputCantidad.value),
                tipoOperacion,
            });
        };
        if (this.formAgregarTicket) {
            this.formAgregarTicket.addEventListener("submit", manejar);
        }
        else {
            this.btnAgregarAlTicket?.addEventListener("click", manejar);
        }
    }
    onCambiarCantidadCarrito(callback) {
        const cuerpoTicket = document.getElementById("cuerpo-tabla-ticket");
        cuerpoTicket?.addEventListener("click", (e) => {
            const objetivo = e.target;
            const boton = objetivo?.closest("[data-cantidad-indice]");
            if (!boton)
                return;
            const indice = Number(boton.dataset.cantidadIndice);
            const direccion = Number(boton.dataset.cantidadDir) === -1 ? -1 : 1;
            if (!Number.isNaN(indice)) {
                callback(indice, direccion);
            }
        });
    }
    onAbrirModalTasaBCV(callback) {
        this.btnTasaBCV?.addEventListener("click", callback);
    }
    onReintentarTasaBCV(callback) {
        this.btnReintentarTasa?.addEventListener("click", callback);
    }
    onGuardarTasaManual(callback) {
        this.formTasa?.addEventListener("submit", (e) => {
            e.preventDefault();
            const valor = parseFloat(this.inputTasaManual?.value ?? "");
            callback(valor);
        });
    }
    onEliminarDelCarrito(callback) {
        const cuerpoTicket = document.getElementById("cuerpo-tabla-ticket");
        cuerpoTicket?.addEventListener("click", (e) => {
            const objetivo = e.target;
            const boton = objetivo?.closest("[data-eliminar-indice]");
            if (!boton)
                return;
            const indice = Number(boton.dataset.eliminarIndice);
            if (!Number.isNaN(indice)) {
                callback(indice);
            }
        });
    }
    onEditarProducto(callback) {
        const cuerpoTabla = document.getElementById("cuerpo-tabla-inventario");
        cuerpoTabla?.addEventListener("click", (e) => {
            const objetivo = e.target;
            const boton = objetivo?.closest("[data-editar-codigo]");
            if (!boton?.dataset.editarCodigo)
                return;
            callback(boton.dataset.editarCodigo);
        });
    }
    onSolicitarEliminarProducto(callback) {
        const cuerpoTabla = document.getElementById("cuerpo-tabla-inventario");
        cuerpoTabla?.addEventListener("click", (e) => {
            const objetivo = e.target;
            const boton = objetivo?.closest("[data-eliminar-codigo]");
            if (!boton?.dataset.eliminarCodigo)
                return;
            callback(boton.dataset.eliminarCodigo);
        });
    }
    onCambiarFiltrosInventario(callback) {
        let timerBuscar = null;
        this.filtroInvBuscar?.addEventListener("input", () => {
            if (timerBuscar !== null)
                window.clearTimeout(timerBuscar);
            timerBuscar = window.setTimeout(callback, 150);
        });
        this.filtroInvTipo?.addEventListener("change", callback);
        this.filtroInvFiscal?.addEventListener("change", callback);
        this.filtroInvStock?.addEventListener("change", callback);
        this.btnLimpiarFiltrosInv?.addEventListener("click", () => {
            if (timerBuscar !== null)
                window.clearTimeout(timerBuscar);
            if (this.filtroInvBuscar)
                this.filtroInvBuscar.value = "";
            if (this.filtroInvTipo)
                this.filtroInvTipo.value = "todos";
            if (this.filtroInvFiscal)
                this.filtroInvFiscal.value = "todos";
            if (this.filtroInvStock)
                this.filtroInvStock.value = "todos";
            callback();
        });
    }
    onCambiarFiltrosHistorial(callback) {
        let timerBuscar = null;
        this.filtroHistBuscar?.addEventListener("input", () => {
            if (timerBuscar !== null)
                window.clearTimeout(timerBuscar);
            timerBuscar = window.setTimeout(callback, 150);
        });
        this.filtroHistTipo?.addEventListener("change", callback);
        this.filtroHistFecha?.addEventListener("change", callback);
        this.btnLimpiarFiltrosHist?.addEventListener("click", () => {
            if (timerBuscar !== null)
                window.clearTimeout(timerBuscar);
            if (this.filtroHistBuscar)
                this.filtroHistBuscar.value = "";
            if (this.filtroHistTipo)
                this.filtroHistTipo.value = "todos";
            if (this.filtroHistFecha)
                this.filtroHistFecha.value = "";
            callback();
        });
    }
    onCambiarPeriodoPanel(callback) {
        this.filtroPanelPeriodo?.addEventListener("change", callback);
    }
    onSolicitarBorrarHistorial(callback) {
        this.btnBorrarHistorial?.addEventListener("click", callback);
    }
    onAbrirCierreDiario(callback) {
        const abrirHoy = () => callback(this.obtenerFechaLocalHoy());
        this.btnAbrirCierrePanel?.addEventListener("click", abrirHoy);
        this.btnAbrirCierreHistorial?.addEventListener("click", abrirHoy);
    }
    onCambiarFechaCierre(callback) {
        this.inputFechaCierre?.addEventListener("change", () => {
            callback(this.inputFechaCierre?.value || this.obtenerFechaLocalHoy());
        });
    }
    onExportarCierreCSV(callback) {
        this.btnExportarCierreCSV?.addEventListener("click", () => {
            callback(this.inputFechaCierre?.value || this.obtenerFechaLocalHoy());
        });
    }
    onExportarRespaldoJSON(callback) {
        this.btnExportarRespaldo?.addEventListener("click", callback);
    }
    onImportarRespaldoJSON(callback) {
        this.inputImportarRespaldo?.addEventListener("change", async () => {
            const archivo = this.inputImportarRespaldo?.files?.[0];
            if (!archivo)
                return;
            try {
                const contenido = await archivo.text();
                callback(contenido);
            }
            catch {
                this.mostrarNotificacion("No se pudo leer el archivo seleccionado.");
            }
            finally {
                if (this.inputImportarRespaldo) {
                    this.inputImportarRespaldo.value = "";
                }
            }
        });
    }
    onProcesarTicket(callback) {
        this.btnProcesarTicket?.addEventListener("click", callback);
    }
    onCancelarTicket(callback) {
        this.btnCancelarTicket?.addEventListener("click", callback);
    }
}
