import {
  iArchivoExportado,
  iCierreDiario,
} from "../interfaces/iExportacion.js";
import {
  EstadoConexion,
  EstadoTasaBCV,
  iDatosAgregarTicket,
  iInventario,
  PantallaApp,
  PeriodoPanel,
} from "../interfaces/iInventario.js";
import {
  FiltroFiscal,
  FiltroStock,
  FiltroTipoProducto,
  iFiltrosInventario,
} from "../interfaces/iProducto.js";
import {
  FiltroTipoTransaccion,
  iDatosEncabezadoTicket,
  iFiltrosHistorial,
  iItemCarrito,
  iResumenCarrito,
  TipoOperacion,
  TipoTransaccion,
} from "../interfaces/iTransaccion.js";
import { mProducto } from "../models/mProducto.js";
import { mTransaccion } from "../models/mTransaccion.js";
import { mUsuario } from "../models/mUsuario.js";
import { iResumenStock } from "../interfaces/iInventario.js";

export class vInventario implements iInventario {
  private btnMenuPanel = document.getElementById("btn-menu-panel");
  private btnMenuInventario = document.getElementById("btn-menu-inventario");
  private btnMenuHistorial = document.getElementById("btn-menu-historial");
  private btnMenuUsuarios = document.getElementById("btn-menu-usuarios");
  private itemMenuUsuarios = document.getElementById("item-menu-usuarios");

  private btnAbrirTicket = document.getElementById("btn-abrir-ticket");
  private btnCancelarTicket = document.getElementById("btn-cancelar-ticket");
  private btnAgregarAlTicket = document.getElementById("btn-agregar-al-ticket");
  private btnProcesarTicket = document.getElementById(
    "btn-procesar-ticket"
  ) as HTMLButtonElement | null;
  private btnBorrarHistorial = document.getElementById("btn-borrar-historial");
  private btnNuevoProducto = document.getElementById("btn-nuevo-producto");
  private btnMigrarNube = document.getElementById("btn-migrar-nube");
  private btnEstadoConexion = document.getElementById("estado-conexion");
  private textoEstadoConexion = document.getElementById(
    "estado-conexion-texto"
  );

  private pantallaPanel = document.getElementById("pantalla-panel");
  private pantallaInventario = document.getElementById("pantalla-inventario");
  private pantallaHistorial = document.getElementById("pantalla-historial");
  private pantallaTicket = document.getElementById("pantalla-ticket");
  private pantallaUsuarios = document.getElementById("pantalla-usuarios");
  private tituloCabecera = document.getElementById("titulo-cabecera");

  private notificacion = document.getElementById("notificacion-app");
  private notificacionTexto = document.getElementById("notificacion-texto");
  private btnCerrarNotificacion = document.getElementById(
    "btn-cerrar-notificacion"
  );
  private errorTicket = document.getElementById("error-ticket");
  private temporizadorAviso: number | null = null;

  private filtroPanelPeriodo = document.getElementById(
    "filtro-panel-periodo"
  ) as HTMLSelectElement | null;

  private filtroInvBuscar = document.getElementById(
    "filtro-inv-buscar"
  ) as HTMLInputElement | null;
  private filtroInvTipo = document.getElementById(
    "filtro-inv-tipo"
  ) as HTMLSelectElement | null;
  private filtroInvFiscal = document.getElementById(
    "filtro-inv-fiscal"
  ) as HTMLSelectElement | null;
  private filtroInvStock = document.getElementById(
    "filtro-inv-stock"
  ) as HTMLSelectElement | null;
  private btnLimpiarFiltrosInv = document.getElementById(
    "btn-limpiar-filtros-inv"
  );

  private filtroHistBuscar = document.getElementById(
    "filtro-hist-buscar"
  ) as HTMLInputElement | null;
  private filtroHistTipo = document.getElementById(
    "filtro-hist-tipo"
  ) as HTMLSelectElement | null;
  private filtroHistFecha = document.getElementById(
    "filtro-hist-fecha"
  ) as HTMLInputElement | null;
  private btnLimpiarFiltrosHist = document.getElementById(
    "btn-limpiar-filtros-hist"
  );

  private modalConfirmar = document.getElementById(
    "modal-confirmar"
  ) as HTMLDialogElement | null;
  private tituloConfirmar = document.getElementById("titulo-modal-confirmar");
  private textoConfirmar = document.getElementById("texto-modal-confirmar");
  private btnCancelarConfirmar = document.getElementById(
    "btn-cancelar-confirmar"
  );
  private btnAceptarConfirmar = document.getElementById(
    "btn-aceptar-confirmar"
  );
  private callbackConfirmacion: (() => void) | null = null;
  private focoPrevioConfirmar: HTMLElement | null = null;

  private modalCierre = document.getElementById(
    "modal-cierre-diario"
  ) as HTMLDialogElement | null;
  private inputFechaCierre = document.getElementById(
    "input-fecha-cierre"
  ) as HTMLInputElement | null;
  private focoPrevioCierre: HTMLElement | null = null;

  private modalTasa = document.getElementById(
    "modal-tasa-bcv"
  ) as HTMLDialogElement | null;
  private formTasa = document.getElementById(
    "form-tasa-bcv"
  ) as HTMLFormElement | null;
  private inputTasaManual = document.getElementById(
    "input-tasa-manual"
  ) as HTMLInputElement | null;
  private errorModalTasa = document.getElementById("error-modal-tasa");
  private btnTasaBCV = document.getElementById("tasa-bcv");
  private btnCerrarTasa = document.getElementById("btn-cerrar-tasa");
  private btnReintentarTasa = document.getElementById("btn-reintentar-tasa");
  private focoPrevioTasa: HTMLElement | null = null;

  private formAgregarTicket = document.getElementById(
    "form-agregar-ticket"
  ) as HTMLFormElement | null;

  private btnAbrirCierrePanel = document.getElementById(
    "btn-abrir-cierre-panel"
  );
  private btnAbrirCierreHistorial = document.getElementById(
    "btn-abrir-cierre-historial"
  );
  private btnCerrarCierre = document.getElementById("btn-cerrar-cierre");
  private btnExportarCierreCSV = document.getElementById(
    "btn-exportar-cierre-csv"
  );
  private btnExportarRespaldo = document.getElementById(
    "btn-exportar-respaldo"
  );
  private btnImportarRespaldo = document.getElementById(
    "btn-importar-respaldo"
  );
  private inputImportarRespaldo = document.getElementById(
    "input-importar-respaldo"
  ) as HTMLInputElement | null;

  // Flags derivados polimórficamente de mUsuario
  private puedeGestionarProd: boolean = true;
  private puedeVerFinanzas: boolean = true;
  private puedeComprar: boolean = true;
  private puedeGestionarUsuarios: boolean = true;
  private operadorActual: string = "Leiro";

  private readonly pantallaAHash: Record<PantallaApp, string> = {
    panel: "#panel",
    inventario: "#inventario",
    historial: "#transacciones",
    ticket: "#nueva-transaccion",
    usuarios: "#usuarios",
  };

  private readonly hashAPantalla: Record<string, PantallaApp> = {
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

  private configurarFiltrosMovil(): void {
    const mq = window.matchMedia("(max-width: 768px)");
    const sincronizar = (esMovil: boolean): void => {
      document
        .querySelectorAll<HTMLDetailsElement>(".filtros-avanzados")
        .forEach((el) => {
          if (esMovil) {
            el.removeAttribute("open");
          } else {
            el.setAttribute("open", "");
          }
        });
    };
    sincronizar(mq.matches);
    mq.addEventListener("change", (e) => sincronizar(e.matches));
  }

  private obtenerFechaLocalHoy(): string {
    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, "0");
    const dia = String(hoy.getDate()).padStart(2, "0");
    return `${anio}-${mes}-${dia}`;
  }

  private formatoNumero = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  private formatearUSD(valor: number): string {
    const signo = valor < 0 ? "-" : "";
    return `${signo}$${this.formatoNumero.format(Math.abs(valor))}`;
  }

  private formatearBs(valor: number): string {
    const signo = valor < 0 ? "-" : "";
    return `${signo}Bs ${this.formatoNumero.format(Math.abs(valor))}`;
  }

  private formatearBsConTasa(valorUSD: number, tasaBCV: number): string {
    if (!tasaBCV || tasaBCV <= 0) return "Bs —";
    return this.formatearBs(valorUSD * tasaBCV);
  }

  private formatearTipoBadge(tipo: TipoOperacion | TipoTransaccion): {
    texto: string;
    clase: string;
  } {
    if (tipo === "venta") {
      return { texto: "Venta", clase: "badge-neutro badge-exito" };
    }
    if (tipo === "mixta") {
      return { texto: "Mixta", clase: "badge-neutro badge-info" };
    }
    return { texto: "Compra", clase: "badge-neutro" };
  }

  private formatearCantidadItem(cantidad: number, unidad: string): string {
    if (unidad === "kg") {
      return `${cantidad.toFixed(2)} ${unidad}`;
    }
    return `${cantidad} ${unidad}`;
  }

  private registrarNavegacion(): void {
    const manejarClick = (e: MouseEvent, pantalla: PantallaApp): void => {
      e.preventDefault();
      this.mostrarPantalla(pantalla);
    };

    this.btnMenuPanel?.addEventListener("click", (e) =>
      manejarClick(e, "panel")
    );
    this.btnMenuInventario?.addEventListener("click", (e) =>
      manejarClick(e, "inventario")
    );
    this.btnMenuHistorial?.addEventListener("click", (e) =>
      manejarClick(e, "historial")
    );
    this.btnMenuUsuarios?.addEventListener("click", (e) =>
      manejarClick(e, "usuarios")
    );
    this.btnAbrirTicket?.addEventListener("click", () =>
      this.mostrarPantalla("ticket")
    );
    this.btnCerrarNotificacion?.addEventListener("click", () => {
      if (this.notificacion) this.notificacion.hidden = true;
    });

    window.addEventListener("hashchange", () => {
      const destino = this.hashAPantalla[window.location.hash];
      if (destino) {
        this.mostrarPantalla(destino, false);
      }
    });
  }

  private registrarModalConfirmacion(): void {
    this.btnCancelarConfirmar?.addEventListener("click", () =>
      this.cerrarConfirmacion()
    );

    this.btnAceptarConfirmar?.addEventListener("click", () => {
      const accion = this.callbackConfirmacion;
      this.cerrarConfirmacion();
      if (accion) accion();
    });

    this.modalConfirmar?.addEventListener("click", (e: MouseEvent) => {
      if (e.target === this.modalConfirmar) {
        this.cerrarConfirmacion();
      }
    });

    this.modalConfirmar?.addEventListener("cancel", (e: Event) => {
      e.preventDefault();
      this.cerrarConfirmacion();
    });
  }

  private registrarModalCierre(): void {
    this.btnCerrarCierre?.addEventListener("click", () =>
      this.cerrarCierreDiario()
    );

    this.modalCierre?.addEventListener("click", (e: MouseEvent) => {
      if (e.target === this.modalCierre) {
        this.cerrarCierreDiario();
      }
    });

    this.modalCierre?.addEventListener("cancel", (e: Event) => {
      e.preventDefault();
      this.cerrarCierreDiario();
    });

    this.btnImportarRespaldo?.addEventListener("click", () => {
      this.inputImportarRespaldo?.click();
    });
  }

  private registrarModalTasa(): void {
    this.btnCerrarTasa?.addEventListener("click", () =>
      this.cerrarModalTasaBCV()
    );

    this.modalTasa?.addEventListener("click", (e: MouseEvent) => {
      if (e.target === this.modalTasa) {
        this.cerrarModalTasaBCV();
      }
    });

    this.modalTasa?.addEventListener("cancel", (e: Event) => {
      e.preventDefault();
      this.cerrarModalTasaBCV();
    });
  }

  private registrarComportamientoFormularioTicket(): void {
    const selectProducto = document.getElementById(
      "select-producto-ticket"
    ) as HTMLSelectElement | null;
    const inputCantidad = document.getElementById(
      "input-cantidad-ticket"
    ) as HTMLInputElement | null;
    const selectTipo = document.getElementById(
      "select-tipo-transaccion"
    ) as HTMLSelectElement | null;
    const lblCantidad = document.getElementById("lbl-cantidad-ticket");

    selectProducto?.addEventListener("change", () => {
      const opcion = selectProducto.selectedOptions[0];
      const tipo = opcion?.dataset.tipo;
      if (!inputCantidad) return;

      if (tipo === "peso") {
        inputCantidad.step = "0.05";
        inputCantidad.min = "0.05";
        inputCantidad.value = "0.50";
      } else {
        inputCantidad.step = "1";
        inputCantidad.min = "1";
        inputCantidad.value = "1";
      }
      this.limpiarErrorTicket();
    });

    selectTipo?.addEventListener("change", () => {
      if (!lblCantidad) return;
      lblCantidad.textContent =
        selectTipo.value === "compra"
          ? "Cantidad a comprar"
          : "Cantidad a vender";
      this.limpiarErrorTicket();
    });
  }

  private escaparHtml(texto: string): string {
    return texto
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  private establecerFechaDispositivo(): void {
    const campoFecha = document.getElementById(
      "fecha-actual"
    ) as HTMLInputElement | null;
    if (!campoFecha) return;
    campoFecha.value = this.obtenerFechaLocalHoy();
  }

  aplicarPermisos(usuario: mUsuario): void {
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
      .querySelectorAll<HTMLElement>("[data-solo-finanzas='true']")
      .forEach((el) => {
        el.hidden = !this.puedeVerFinanzas;
      });

    document
      .querySelectorAll<HTMLElement>("[data-solo-gestion='true']")
      .forEach((el) => {
        el.hidden = !this.puedeGestionarProd;
      });

    // Mantener jerarquía dominante (40px) en Ventas cuando el usuario es Cajero
    const cardDashVentas = document.getElementById("card-dash-ventas");
    const dashVentasEl = document.getElementById("dash-ventas");
    if (cardDashVentas && dashVentasEl) {
      cardDashVentas.classList.toggle(
        "card-dashboard--principal",
        !this.puedeVerFinanzas
      );
      dashVentasEl.classList.toggle("kpi-dominante", !this.puedeVerFinanzas);
      dashVentasEl.classList.toggle("kpi-secundario", this.puedeVerFinanzas);
    }

    const cardCierreVentas = document.getElementById("cierre-card-ventas");
    const cierreVentasEl = document.getElementById("cierre-ventas-usd");
    if (cardCierreVentas && cierreVentasEl) {
      cardCierreVentas.classList.toggle(
        "cierre-metrica--principal",
        !this.puedeVerFinanzas
      );
      cierreVentasEl.classList.toggle("kpi-dominante", !this.puedeVerFinanzas);
      cierreVentasEl.classList.toggle("kpi-secundario", this.puedeVerFinanzas);
    }

    // Restringir opción Compra en ticket si es Cajero
    const selectTipo = document.getElementById(
      "select-tipo-transaccion"
    ) as HTMLSelectElement | null;
    if (selectTipo) {
      const opcionCompra = selectTipo.querySelector<HTMLOptionElement>(
        'option[value="compra"]'
      );
      if (opcionCompra) {
        opcionCompra.hidden = !this.puedeComprar;
        opcionCompra.disabled = !this.puedeComprar;
      }
      if (!this.puedeComprar) {
        selectTipo.value = "venta";
      }
    }

    // Operador actual en el ticket
    const inputUsuario = document.getElementById(
      "input-usuario"
    ) as HTMLInputElement | null;
    if (inputUsuario) {
      inputUsuario.value = this.operadorActual;
    }

    const destinoHash = this.hashAPantalla[window.location.hash];
    if (destinoHash) {
      this.mostrarPantalla(destinoHash, false);
    } else if (
      !usuario.puedeGestionarUsuarios() &&
      this.pantallaUsuarios &&
      !this.pantallaUsuarios.hidden
    ) {
      this.mostrarPantalla("inventario");
    }
  }

  obtenerEncabezadoTicket(): iDatosEncabezadoTicket {
    const inputCliente = document.getElementById(
      "input-cliente"
    ) as HTMLInputElement | null;
    const inputUsuario = document.getElementById(
      "input-usuario"
    ) as HTMLInputElement | null;
    const campoFecha = document.getElementById(
      "fecha-actual"
    ) as HTMLInputElement | null;

    return {
      contraparte: inputCliente?.value.trim() || "Mostrador",
      usuario: inputUsuario?.value.trim() || this.operadorActual,
      fecha: campoFecha?.value || this.obtenerFechaLocalHoy(),
    };
  }

  obtenerPeriodoPanel(): PeriodoPanel {
    return this.filtroPanelPeriodo?.value === "historico" ? "historico" : "hoy";
  }

  obtenerFiltrosInventario(): iFiltrosInventario {
    return {
      texto: this.filtroInvBuscar?.value ?? "",
      tipo: (this.filtroInvTipo?.value ?? "todos") as FiltroTipoProducto,
      fiscal: (this.filtroInvFiscal?.value ?? "todos") as FiltroFiscal,
      stock: (this.filtroInvStock?.value ?? "todos") as FiltroStock,
    };
  }

  obtenerFiltrosHistorial(): iFiltrosHistorial {
    return {
      texto: this.filtroHistBuscar?.value ?? "",
      tipo: (this.filtroHistTipo?.value ?? "todos") as FiltroTipoTransaccion,
      fecha: this.filtroHistFecha?.value ?? "",
    };
  }

  mostrarPantalla(pantalla: PantallaApp, sincronizarHash: boolean = true): void {
    if (pantalla === "usuarios" && !this.puedeGestionarUsuarios) {
      pantalla = "inventario";
    }

    const pantallas: Record<PantallaApp, HTMLElement | null> = {
      panel: this.pantallaPanel,
      inventario: this.pantallaInventario,
      historial: this.pantallaHistorial,
      ticket: this.pantallaTicket,
      usuarios: this.pantallaUsuarios,
    };

    const titulos: Record<PantallaApp, string> = {
      panel: "Panel principal",
      inventario: "Inventario",
      historial: "Transacciones",
      ticket: "Transacciones / Nueva transacción",
      usuarios: "Usuarios",
    };

    const botones: Partial<Record<PantallaApp, HTMLElement | null>> = {
      panel: this.btnMenuPanel,
      inventario: this.btnMenuInventario,
      historial: this.btnMenuHistorial,
      ticket: this.btnMenuHistorial,
      usuarios: this.btnMenuUsuarios,
    };

    Object.values(pantallas).forEach((el) => {
      if (el) el.hidden = true;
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
    if (actual) actual.hidden = false;
    if (this.tituloCabecera) this.tituloCabecera.textContent = titulos[pantalla];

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

  actualizarTasaBCV(texto: string, estado: EstadoTasaBCV): void {
    const contenedor = document.getElementById("tasa-bcv");
    const etiquetaTexto = document.getElementById("tasa-bcv-texto");

    if (etiquetaTexto) etiquetaTexto.textContent = texto;
    if (!contenedor) return;

    contenedor.classList.toggle("is-loading", estado === "cargando");
    contenedor.classList.toggle("is-offline", estado === "offline");
    contenedor.setAttribute("aria-busy", String(estado === "cargando"));
  }

  actualizarEstadoConexion(texto: string, estado: EstadoConexion): void {
    if (this.textoEstadoConexion) {
      this.textoEstadoConexion.textContent = texto;
    }
    if (!this.btnEstadoConexion) return;
    this.btnEstadoConexion.classList.toggle("is-local", estado === "local");
    this.btnEstadoConexion.classList.toggle("is-online", estado === "online");
    this.btnEstadoConexion.classList.toggle("is-offline", estado === "offline");
    this.btnEstadoConexion.classList.toggle(
      "is-syncing",
      estado === "sincronizando"
    );
  }

  configurarModoNube(esNube: boolean, esAdmin: boolean): void {
    if (this.btnMigrarNube) {
      this.btnMigrarNube.hidden = !(esNube && esAdmin);
    }
    if (this.btnBorrarHistorial && esNube) {
      this.btnBorrarHistorial.hidden = true;
    }
  }

  renderizarTabla(
    productosVisibles: mProducto[],
    totalCatalogo: number,
    tasaBCV: number,
    capitalInvertidoUSD: number,
    valorVentaUSD: number
  ): void {
    const cuerpoTabla = document.getElementById("cuerpo-tabla-inventario");
    const lblResultados = document.getElementById("lbl-inv-resultados");
    if (!cuerpoTabla) return;

    const colspan =
      4 + (this.puedeVerFinanzas ? 3 : 0) + (this.puedeGestionarProd ? 1 : 0);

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
    } else if (productosVisibles.length === 0) {
      cuerpoTabla.innerHTML = `
        <tr>
          <td colspan="${colspan}" class="celda-vacia">
            Ningún artículo coincide con los filtros seleccionados
          </td>
        </tr>
      `;
    } else {
      cuerpoTabla.innerHTML = productosVisibles
        .map((prod) => {
          const ventaBs = prod.calcPrecioVentaBs(tasaBCV);
          const gananciaUnit = prod.calcGananciaUnitariaUSD();
          const porcentaje = prod.calcPorcentajeGanancia();
          const costoStock = prod.calcCostoStockUSD();
          const claseBadgeStock =
            prod.cantidad <= 0
              ? "badge-neutro badge-peligro"
              : prod.tieneStockBajo()
                ? "badge-neutro badge-aviso"
                : "badge-neutro";
          const etiquetaStock =
            prod.cantidad <= 0
              ? "Agotado"
              : prod.tieneStockBajo()
                ? `${prod.formatearCantidad()} · Bajo`
                : prod.formatearCantidad();
          const nombreEsc = this.escaparHtml(prod.nombre);
          const codigoEsc = this.escaparHtml(prod.codigo);
          const etiquetaMargen =
            prod.precioCompraUSD > 0
              ? `${porcentaje > 0 ? "+" : ""}${porcentaje.toFixed(1)}%`
              : "Sin costo";
          const claseMargen =
            prod.precioCompraUSD <= 0
              ? "detalle-secundario"
              : gananciaUnit > 0
                ? "detalle-secundario texto-positivo"
                : gananciaUnit < 0
                  ? "detalle-secundario texto-negativo"
                  : "detalle-secundario";
          const claseGanancia =
            gananciaUnit < 0 ? " class=\"texto-negativo\"" : "";

          const celdaCosto = this.puedeVerFinanzas
            ? `<td class="celda-numero">${this.formatearUSD(
                prod.precioCompraUSD
              )} / ${prod.unidadMedida()}</td>`
            : "";

          const celdasGananciaYCapital = this.puedeVerFinanzas
            ? `
              <td class="celda-numero">
                <strong${claseGanancia}>${this.formatearUSD(gananciaUnit)}</strong>
                <span class="${claseMargen}">${etiquetaMargen}</span>
              </td>
              <td class="celda-numero">
                <strong>${this.formatearUSD(costoStock)}</strong>
                <span class="detalle-secundario">Venta: ${this.formatearUSD(
                  prod.calcValorVentaStockUSD()
                )}</span>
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
                <span class="detalle-secundario">${prod.tipo() === "peso" ? "Granel (kg)" : "Unidad"
            }</span>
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

    if (lblTipos) lblTipos.textContent = String(totalCatalogo);
    if (lblCosto) lblCosto.textContent = this.formatearUSD(capitalInvertidoUSD);
    if (lblActivos) lblActivos.textContent = this.formatearUSD(valorVentaUSD);
  }

  renderizarSelectProductos(productos: mProducto[]): void {
    const selectProducto = document.getElementById(
      "select-producto-ticket"
    ) as HTMLSelectElement | null;
    if (!selectProducto) return;

    selectProducto.innerHTML = '<option value="">Seleccionar producto</option>';

    for (const prod of productos) {
      const opcion = document.createElement("option");
      opcion.value = prod.codigo;
      opcion.dataset.tipo = prod.tipo();

      const etiquetaStock =
        prod.cantidad > 0
          ? `Stock: ${prod.formatearCantidad()}`
          : this.puedeComprar
            ? "Agotado (solo compra)"
            : "Agotado";

      const textoPrecios = this.puedeVerFinanzas
        ? `Costo: ${this.formatearUSD(
            prod.precioCompraUSD
          )} · Venta: ${this.formatearUSD(
            prod.precioVentaUSD
          )}/${prod.unidadMedida()}`
        : `${this.formatearUSD(prod.precioVentaUSD)}/${prod.unidadMedida()}`;

      opcion.text = `${prod.nombre} (${etiquetaStock}) — ${textoPrecios} [${prod.etiquetaFiscal()}]`;
      selectProducto.appendChild(opcion);
    }
  }

  renderizarCarrito(
    carrito: iItemCarrito[],
    resumen: iResumenCarrito,
    tasaBCV: number
  ): void {
    const cuerpoTicket = document.getElementById("cuerpo-tabla-ticket");
    if (!cuerpoTicket) return;

    if (carrito.length === 0) {
      cuerpoTicket.innerHTML = `
        <tr>
          <td colspan="7" class="celda-vacia">
            La lista está vacía. Selecciona un producto para comenzar
          </td>
        </tr>
      `;
    } else {
      cuerpoTicket.innerHTML = carrito
        .map((item, indice) => {
          const badge = this.formatearTipoBadge(item.tipoOperacion);
          const etiquetaPrecio =
            item.tipoOperacion === "compra" ? "Costo" : "Público";
          const nombreEsc = this.escaparHtml(item.nombre);

          return `
            <tr>
              <td>
                <strong>${nombreEsc}</strong>
                <span class="detalle-secundario">${item.esExentoIVA ? "Exento" : "IVA 16%"
            }</span>
              </td>
              <td><span class="${badge.clase}">${badge.texto}</span></td>
              <td class="celda-numero">
                <div class="control-cantidad">
                  <button type="button" class="btn btn-texto btn-cantidad" data-cantidad-indice="${indice}" data-cantidad-dir="-1" aria-label="Disminuir cantidad de ${nombreEsc}">−</button>
                  <span class="cantidad-valor">${this.formatearCantidadItem(
                    item.cantidad,
                    item.unidad
                  )}</span>
                  <button type="button" class="btn btn-texto btn-cantidad" data-cantidad-indice="${indice}" data-cantidad-dir="1" aria-label="Aumentar cantidad de ${nombreEsc}">+</button>
                </div>
              </td>
              <td class="celda-numero">
                ${this.formatearUSD(item.precioUSD)}
                <span class="detalle-secundario">${etiquetaPrecio}</span>
              </td>
              <td class="celda-numero">${this.formatearUSD(item.ivaUSD)}</td>
              <td class="celda-numero"><strong>${this.formatearUSD(
                item.totalUSD
              )}</strong></td>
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
      lblTotalFinal.innerHTML = `${this.formatearUSD(
        resumen.totalUSD
      )}<span class="detalle-secundario">${this.formatearBsConTasa(
        resumen.totalUSD,
        tasaBCV
      )}</span>`;
    }
  }

  renderizarHistorial(
    historialVisible: mTransaccion[],
    totalHistorial: number
  ): void {
    const cuerpoHistorial = document.getElementById("cuerpo-tabla-historial");
    const lblResultados = document.getElementById("lbl-hist-resultados");
    if (!cuerpoHistorial) return;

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

    const filas: string[] = [];
    for (let i = historialVisible.length - 1; i >= 0; i--) {
      const tx = historialVisible[i];
      const badge = this.formatearTipoBadge(tx.tipo());
      const gananciaTx = tx.impactoGananciaUSD();
      const claseGanancia =
        gananciaTx > 0
          ? "celda-numero texto-positivo"
          : gananciaTx < 0
            ? "celda-numero texto-negativo"
            : "celda-numero";

      const detalleHtml =
        tx.detalle.length > 0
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

  renderizarDashboard(
    gananciaUSD: number,
    totalVentasUSD: number,
    totalComprasUSD: number,
    capitalInvertidoUSD: number,
    resumenStock: iResumenStock,
    tasaBCV: number,
    alertas: mProducto[],
    periodo: PeriodoPanel
  ): void {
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
      dashGananciaBs.textContent = `${this.formatearBsConTasa(
        gananciaUSD,
        tasaBCV
      )} · sin IVA`;
    }
    if (dashVentas) dashVentas.textContent = this.formatearUSD(totalVentasUSD);
    if (dashVentasBs) {
      dashVentasBs.textContent = this.formatearBsConTasa(
        totalVentasUSD,
        tasaBCV
      );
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
      } else {
        const partes: string[] = [];
        if (resumenStock.totalUnidades > 0) {
          partes.push(`${resumenStock.totalUnidades} und`);
        }
        if (resumenStock.totalKilogramos > 0) {
          partes.push(`${resumenStock.totalKilogramos.toFixed(2)} kg`);
        }
        if (resumenStock.articulosAgotados > 0) {
          partes.push(
            `${resumenStock.articulosAgotados} ${
              resumenStock.articulosAgotados === 1 ? "agotado" : "agotados"
            }`
          );
        }
        dashStockDetalle.textContent =
          partes.length > 0 ? partes.join(" · ") : "Todo el catálogo agotado";
      }
    }

    if (dashAlertas) {
      if (alertas.length === 0) {
        dashAlertas.innerHTML =
          '<li class="sin-alertas">Todo el inventario está sobre el umbral mínimo</li>';
      } else {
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

  abrirCierreDiario(cierre: iCierreDiario): void {
    this.renderizarCierreDiario(cierre);
    if (this.modalCierre && !this.modalCierre.open) {
      this.focoPrevioCierre = document.activeElement as HTMLElement | null;
      this.modalCierre.showModal();
      this.btnCerrarCierre?.focus();
    }
  }

  renderizarCierreDiario(cierre: iCierreDiario): void {
    if (this.inputFechaCierre) this.inputFechaCierre.value = cierre.fecha;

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
      } else {
        const partes: string[] = [];
        if (cierre.cantidadVentas > 0) {
          partes.push(
            `${cierre.cantidadVentas} ${cierre.cantidadVentas === 1 ? "venta" : "ventas"}`
          );
        }
        if (cierre.cantidadCompras > 0) {
          partes.push(
            `${cierre.cantidadCompras} ${cierre.cantidadCompras === 1 ? "compra" : "compras"}`
          );
        }
        if (cierre.cantidadMixtas > 0) {
          partes.push(
            `${cierre.cantidadMixtas} ${cierre.cantidadMixtas === 1 ? "mixta" : "mixtas"}`
          );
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
      gananciaUsdEl.classList.toggle(
        "texto-negativo",
        cierre.gananciaBrutaUSD < 0
      );
    }
    if (gananciaBsEl) {
      gananciaBsEl.textContent =
        cierre.tasaBCV > 0 ? this.formatearBs(cierre.gananciaBrutaBs) : "Bs —";
    }
    if (ivaEl) ivaEl.textContent = this.formatearUSD(cierre.ivaRecaudadoUSD);
    if (comprasEl) {
      comprasEl.textContent = this.formatearUSD(cierre.totalComprasUSD);
    }
    if (balanceUsdEl) {
      balanceUsdEl.textContent = this.formatearUSD(cierre.balanceNetoUSD);
      balanceUsdEl.classList.toggle(
        "texto-negativo",
        cierre.balanceNetoUSD < 0
      );
      balanceUsdEl.classList.toggle(
        "texto-positivo",
        cierre.balanceNetoUSD > 0
      );
    }
    if (balanceBsEl) {
      balanceBsEl.textContent =
        cierre.tasaBCV > 0 ? this.formatearBs(cierre.balanceNetoBs) : "Bs —";
    }

    if (!cuerpoCierre) return;

    if (cierre.transacciones.length === 0) {
      cuerpoCierre.innerHTML = `
        <tr>
          <td colspan="${colspan}" class="celda-vacia">
            No se registraron movimientos en la fecha ${this.escaparHtml(
              cierre.fecha
            )}
          </td>
        </tr>
      `;
      return;
    }

    cuerpoCierre.innerHTML = cierre.transacciones
      .map((tx) => {
        const badge = this.formatearTipoBadge(tx.tipo());
        const gananciaTx = tx.impactoGananciaUSD();
        const claseGanancia =
          gananciaTx > 0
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

  cerrarCierreDiario(): void {
    if (this.modalCierre?.open) {
      this.modalCierre.close();
    }
    this.focoPrevioCierre?.focus();
    this.focoPrevioCierre = null;
  }

  abrirModalTasaBCV(tasaActual: number, tieneTasa: boolean): void {
    if (this.errorModalTasa) {
      this.errorModalTasa.textContent = "";
      this.errorModalTasa.hidden = true;
    }
    if (this.inputTasaManual) {
      this.inputTasaManual.value =
        tieneTasa && tasaActual > 0 ? tasaActual.toFixed(2) : "";
    }
    if (this.modalTasa && !this.modalTasa.open) {
      this.focoPrevioTasa = document.activeElement as HTMLElement | null;
      this.modalTasa.showModal();
      this.inputTasaManual?.focus();
    }
  }

  cerrarModalTasaBCV(): void {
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

  mostrarErrorTasaBCV(mensaje: string): void {
    if (!this.errorModalTasa) return;
    this.errorModalTasa.textContent = mensaje;
    this.errorModalTasa.hidden = false;
  }

  descargarArchivo(archivo: iArchivoExportado): void {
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

  reiniciarFormularioTicket(): void {
    const selectProducto = document.getElementById(
      "select-producto-ticket"
    ) as HTMLSelectElement | null;
    const inputCantidad = document.getElementById(
      "input-cantidad-ticket"
    ) as HTMLInputElement | null;
    const selectTipo = document.getElementById(
      "select-tipo-transaccion"
    ) as HTMLSelectElement | null;
    const lblCantidad = document.getElementById("lbl-cantidad-ticket");

    if (selectProducto) selectProducto.value = "";
    if (inputCantidad) {
      inputCantidad.step = "1";
      inputCantidad.min = "1";
      inputCantidad.value = "1";
    }
    if (selectTipo) selectTipo.value = "venta";
    if (lblCantidad) lblCantidad.textContent = "Cantidad a vender";
  }

  establecerProcesandoTicket(procesando: boolean): void {
    if (!this.btnProcesarTicket) return;
    this.btnProcesarTicket.disabled = procesando;
    this.btnProcesarTicket.textContent = procesando
      ? "Procesando..."
      : "Procesar";
  }

  mostrarErrorTicket(mensaje: string): void {
    if (!this.errorTicket) return;
    this.errorTicket.textContent = mensaje;
    this.errorTicket.hidden = false;
  }

  limpiarErrorTicket(): void {
    if (!this.errorTicket) return;
    this.errorTicket.textContent = "";
    this.errorTicket.hidden = true;
  }

  mostrarNotificacion(mensaje: string): void {
    if (!this.notificacion || !this.notificacionTexto) return;

    this.notificacionTexto.textContent = mensaje;
    this.notificacion.hidden = false;

    if (this.temporizadorAviso !== null) {
      window.clearTimeout(this.temporizadorAviso);
    }
    this.temporizadorAviso = window.setTimeout(() => {
      if (this.notificacion) this.notificacion.hidden = true;
    }, 5000);
  }

  abrirConfirmacion(
    titulo: string,
    mensaje: string,
    alConfirmar: () => void,
    textoBotonAceptar: string = "Eliminar"
  ): void {
    this.callbackConfirmacion = alConfirmar;
    if (this.tituloConfirmar) this.tituloConfirmar.textContent = titulo;
    if (this.textoConfirmar) this.textoConfirmar.textContent = mensaje;
    if (this.btnAceptarConfirmar) {
      this.btnAceptarConfirmar.textContent = textoBotonAceptar;
    }
    if (this.modalConfirmar && !this.modalConfirmar.open) {
      this.focoPrevioConfirmar = document.activeElement as HTMLElement | null;
      this.modalConfirmar.showModal();
      this.btnCancelarConfirmar?.focus();
    }
  }

  cerrarConfirmacion(): void {
    if (this.modalConfirmar?.open) {
      this.modalConfirmar.close();
    }
    this.callbackConfirmacion = null;
    this.focoPrevioConfirmar?.focus();
    this.focoPrevioConfirmar = null;
  }

  onAgregarAlTicket(callback: (datos: iDatosAgregarTicket) => void): void {
    const manejar = (e: Event): void => {
      e.preventDefault();
      const selectProducto = document.getElementById(
        "select-producto-ticket"
      ) as HTMLSelectElement | null;
      const inputCantidad = document.getElementById(
        "input-cantidad-ticket"
      ) as HTMLInputElement | null;
      const selectTipo = document.getElementById(
        "select-tipo-transaccion"
      ) as HTMLSelectElement | null;

      if (!selectProducto || !inputCantidad || !selectTipo) return;

      const tipoOperacion: TipoOperacion =
        selectTipo.value === "compra" && this.puedeComprar ? "compra" : "venta";

      callback({
        codigo: selectProducto.value,
        cantidad: parseFloat(inputCantidad.value),
        tipoOperacion,
      });
    };

    if (this.formAgregarTicket) {
      this.formAgregarTicket.addEventListener("submit", manejar);
    } else {
      this.btnAgregarAlTicket?.addEventListener("click", manejar);
    }
  }

  onCambiarCantidadCarrito(
    callback: (indice: number, direccion: -1 | 1) => void
  ): void {
    const cuerpoTicket = document.getElementById("cuerpo-tabla-ticket");
    cuerpoTicket?.addEventListener("click", (e: MouseEvent) => {
      const objetivo = e.target as HTMLElement | null;
      const boton = objetivo?.closest<HTMLButtonElement>(
        "[data-cantidad-indice]"
      );
      if (!boton) return;

      const indice = Number(boton.dataset.cantidadIndice);
      const direccion = Number(boton.dataset.cantidadDir) === -1 ? -1 : 1;
      if (!Number.isNaN(indice)) {
        callback(indice, direccion);
      }
    });
  }

  onAbrirModalTasaBCV(callback: () => void): void {
    this.btnTasaBCV?.addEventListener("click", callback);
  }

  onMigrarNube(callback: () => void): void {
    this.btnMigrarNube?.addEventListener("click", callback);
  }

  onSincronizarPendientes(callback: () => void): void {
    this.btnEstadoConexion?.addEventListener("click", callback);
  }

  onReintentarTasaBCV(callback: () => void): void {
    this.btnReintentarTasa?.addEventListener("click", callback);
  }

  onGuardarTasaManual(callback: (tasa: number) => void): void {
    this.formTasa?.addEventListener("submit", (e: SubmitEvent) => {
      e.preventDefault();
      const valor = parseFloat(this.inputTasaManual?.value ?? "");
      callback(valor);
    });
  }

  onEliminarDelCarrito(callback: (indice: number) => void): void {
    const cuerpoTicket = document.getElementById("cuerpo-tabla-ticket");
    cuerpoTicket?.addEventListener("click", (e: MouseEvent) => {
      const objetivo = e.target as HTMLElement | null;
      const boton = objetivo?.closest<HTMLButtonElement>(
        "[data-eliminar-indice]"
      );
      if (!boton) return;

      const indice = Number(boton.dataset.eliminarIndice);
      if (!Number.isNaN(indice)) {
        callback(indice);
      }
    });
  }

  onEditarProducto(callback: (codigo: string) => void): void {
    const cuerpoTabla = document.getElementById("cuerpo-tabla-inventario");
    cuerpoTabla?.addEventListener("click", (e: MouseEvent) => {
      const objetivo = e.target as HTMLElement | null;
      const boton = objetivo?.closest<HTMLButtonElement>(
        "[data-editar-codigo]"
      );
      if (!boton?.dataset.editarCodigo) return;
      callback(boton.dataset.editarCodigo);
    });
  }

  onSolicitarEliminarProducto(callback: (codigo: string) => void): void {
    const cuerpoTabla = document.getElementById("cuerpo-tabla-inventario");
    cuerpoTabla?.addEventListener("click", (e: MouseEvent) => {
      const objetivo = e.target as HTMLElement | null;
      const boton = objetivo?.closest<HTMLButtonElement>(
        "[data-eliminar-codigo]"
      );
      if (!boton?.dataset.eliminarCodigo) return;
      callback(boton.dataset.eliminarCodigo);
    });
  }

  onCambiarFiltrosInventario(callback: () => void): void {
    let timerBuscar: number | null = null;
    this.filtroInvBuscar?.addEventListener("input", () => {
      if (timerBuscar !== null) window.clearTimeout(timerBuscar);
      timerBuscar = window.setTimeout(callback, 150);
    });
    this.filtroInvTipo?.addEventListener("change", callback);
    this.filtroInvFiscal?.addEventListener("change", callback);
    this.filtroInvStock?.addEventListener("change", callback);

    this.btnLimpiarFiltrosInv?.addEventListener("click", () => {
      if (timerBuscar !== null) window.clearTimeout(timerBuscar);
      if (this.filtroInvBuscar) this.filtroInvBuscar.value = "";
      if (this.filtroInvTipo) this.filtroInvTipo.value = "todos";
      if (this.filtroInvFiscal) this.filtroInvFiscal.value = "todos";
      if (this.filtroInvStock) this.filtroInvStock.value = "todos";
      callback();
    });
  }

  onCambiarFiltrosHistorial(callback: () => void): void {
    let timerBuscar: number | null = null;
    this.filtroHistBuscar?.addEventListener("input", () => {
      if (timerBuscar !== null) window.clearTimeout(timerBuscar);
      timerBuscar = window.setTimeout(callback, 150);
    });
    this.filtroHistTipo?.addEventListener("change", callback);
    this.filtroHistFecha?.addEventListener("change", callback);

    this.btnLimpiarFiltrosHist?.addEventListener("click", () => {
      if (timerBuscar !== null) window.clearTimeout(timerBuscar);
      if (this.filtroHistBuscar) this.filtroHistBuscar.value = "";
      if (this.filtroHistTipo) this.filtroHistTipo.value = "todos";
      if (this.filtroHistFecha) this.filtroHistFecha.value = "";
      callback();
    });
  }

  onCambiarPeriodoPanel(callback: () => void): void {
    this.filtroPanelPeriodo?.addEventListener("change", callback);
  }

  onSolicitarBorrarHistorial(callback: () => void): void {
    this.btnBorrarHistorial?.addEventListener("click", callback);
  }

  onAbrirCierreDiario(callback: (fecha: string) => void): void {
    const abrirHoy = (): void => callback(this.obtenerFechaLocalHoy());
    this.btnAbrirCierrePanel?.addEventListener("click", abrirHoy);
    this.btnAbrirCierreHistorial?.addEventListener("click", abrirHoy);
  }

  onCambiarFechaCierre(callback: (fecha: string) => void): void {
    this.inputFechaCierre?.addEventListener("change", () => {
      callback(this.inputFechaCierre?.value || this.obtenerFechaLocalHoy());
    });
  }

  onExportarCierreCSV(callback: (fecha: string) => void): void {
    this.btnExportarCierreCSV?.addEventListener("click", () => {
      callback(this.inputFechaCierre?.value || this.obtenerFechaLocalHoy());
    });
  }

  onExportarRespaldoJSON(callback: () => void): void {
    this.btnExportarRespaldo?.addEventListener("click", callback);
  }

  onImportarRespaldoJSON(callback: (contenido: string) => void): void {
    this.inputImportarRespaldo?.addEventListener("change", async () => {
      const archivo = this.inputImportarRespaldo?.files?.[0];
      if (!archivo) return;

      try {
        const contenido = await archivo.text();
        callback(contenido);
      } catch {
        this.mostrarNotificacion("No se pudo leer el archivo seleccionado.");
      } finally {
        if (this.inputImportarRespaldo) {
          this.inputImportarRespaldo.value = "";
        }
      }
    });
  }

  onProcesarTicket(callback: () => void): void {
    this.btnProcesarTicket?.addEventListener("click", callback);
  }

  onCancelarTicket(callback: () => void): void {
    this.btnCancelarTicket?.addEventListener("click", callback);
  }
}