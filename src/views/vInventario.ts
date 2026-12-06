import {
  EstadoTasaBCV,
  iDatosAgregarTicket,
  iInventario,
  PantallaApp,
} from "../interfaces/iInventario.js";
import {
  iDatosEncabezadoTicket,
  iItemCarrito,
  iResumenCarrito,
  TipoOperacion,
} from "../interfaces/iTransaccion.js";
import { mProducto } from "../models/mProducto.js";
import { mTransaccion } from "../models/mTransaccion.js";

export class vInventario implements iInventario {
  private btnMenuPanel = document.getElementById("btn-menu-panel");
  private btnMenuInventario = document.getElementById("btn-menu-inventario");
  private btnMenuHistorial = document.getElementById("btn-menu-historial");
  private btnAbrirTicket = document.getElementById("btn-abrir-ticket");
  private btnCancelarTicket = document.getElementById("btn-cancelar-ticket");
  private btnAgregarAlTicket = document.getElementById("btn-agregar-al-ticket");
  private btnProcesarTicket = document.getElementById(
    "btn-procesar-ticket"
  ) as HTMLButtonElement | null;

  private pantallaPanel = document.getElementById("pantalla-panel");
  private pantallaInventario = document.getElementById("pantalla-inventario");
  private pantallaHistorial = document.getElementById("pantalla-historial");
  private pantallaTicket = document.getElementById("pantalla-ticket");
  private tituloCabecera = document.getElementById("titulo-cabecera");

  private notificacion = document.getElementById("notificacion-app");
  private notificacionTexto = document.getElementById("notificacion-texto");
  private btnCerrarNotificacion = document.getElementById(
    "btn-cerrar-notificacion"
  );
  private errorTicket = document.getElementById("error-ticket");
  private temporizadorAviso: number | null = null;

  constructor() {
    this.registrarNavegacion();
    this.registrarComportamientoFormularioTicket();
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
    this.btnAbrirTicket?.addEventListener("click", () =>
      this.mostrarPantalla("ticket")
    );
    this.btnCerrarNotificacion?.addEventListener("click", () => {
      if (this.notificacion) this.notificacion.hidden = true;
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

    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, "0");
    const dia = String(hoy.getDate()).padStart(2, "0");
    campoFecha.value = `${anio}-${mes}-${dia}`;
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
      usuario: inputUsuario?.value.trim() || "Leiro",
      fecha: campoFecha?.value || new Date().toISOString().slice(0, 10),
    };
  }

  mostrarPantalla(pantalla: PantallaApp): void {
    const pantallas: Record<PantallaApp, HTMLElement | null> = {
      panel: this.pantallaPanel,
      inventario: this.pantallaInventario,
      historial: this.pantallaHistorial,
      ticket: this.pantallaTicket,
    };

    const titulos: Record<PantallaApp, string> = {
      panel: "Panel Principal",
      inventario: "Control de Inventario",
      historial: "Transacciones",
      ticket: "Nueva Transacción",
    };

    const botones: Partial<Record<PantallaApp, HTMLElement | null>> = {
      panel: this.btnMenuPanel,
      inventario: this.btnMenuInventario,
      historial: this.btnMenuHistorial,
    };

    Object.values(pantallas).forEach((el) => {
      if (el) el.hidden = true;
    });

    [this.btnMenuPanel, this.btnMenuInventario, this.btnMenuHistorial].forEach(
      (btn) => {
        btn?.classList.remove("activo");
        btn?.removeAttribute("aria-current");
      }
    );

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

  renderizarTabla(
    productos: mProducto[],
    tasaBCV: number,
    valorTotalUSD: number
  ): void {
    const cuerpoTabla = document.getElementById("cuerpo-tabla-inventario");
    if (!cuerpoTabla) return;

    if (productos.length === 0) {
      cuerpoTabla.innerHTML = `
        <tr>
          <td colspan="6" class="celda-vacia">
            No hay artículos registrados. Pulsa "Nuevo Producto" para cargar tu inventario.
          </td>
        </tr>
      `;
    } else {
      cuerpoTabla.innerHTML = productos
        .map((prod) => {
          const precioBs = prod.calcPrecioBs(tasaBCV);
          const totalFilaUSD = prod.calcValorStockUSD();
          const claseBadgeStock = prod.tieneStockBajo()
            ? "badge-neutro badge-solido"
            : "badge-neutro";

          return `
            <tr>
              <td>
                <strong>${this.escaparHtml(prod.nombre)}</strong>
                <span class="detalle-secundario">${
                  prod.tipo() === "peso" ? "Granel (kg)" : "Unidad"
                }</span>
              </td>
              <td><span class="badge-neutro">${prod.etiquetaFiscal()}</span></td>
              <td class="celda-numero">
                <span class="${claseBadgeStock}">${prod.formatearCantidad()}</span>
              </td>
              <td class="celda-numero">$${prod.precioUSD.toFixed(2)} / ${prod.unidadMedida()}</td>
              <td class="celda-numero">Bs ${precioBs.toFixed(2)}</td>
              <td class="celda-numero"><strong>$${totalFilaUSD.toFixed(2)}</strong></td>
            </tr>
          `;
        })
        .join("");
    }

    const lblTipos = document.getElementById("lbl-inv-tipos");
    const lblActivos = document.getElementById("lbl-inv-activos");

    if (lblTipos) lblTipos.textContent = String(productos.length);
    if (lblActivos) lblActivos.textContent = `$${valorTotalUSD.toFixed(2)}`;
  }

  renderizarSelectProductos(productos: mProducto[]): void {
    const selectProducto = document.getElementById(
      "select-producto-ticket"
    ) as HTMLSelectElement | null;
    if (!selectProducto) return;

    selectProducto.innerHTML =
      '<option value="">-- Seleccione un producto --</option>';

    for (const prod of productos) {
      const opcion = document.createElement("option");
      opcion.value = prod.codigo;
      opcion.dataset.tipo = prod.tipo();

      const etiquetaStock =
        prod.cantidad > 0
          ? `Stock: ${prod.formatearCantidad()}`
          : "AGOTADO (solo compra)";
      opcion.text = `${prod.nombre} (${etiquetaStock}) — $${prod.precioUSD.toFixed(
        2
      )}/${prod.unidadMedida()} [${prod.etiquetaFiscal()}]`;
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
            La lista de artículos está vacía. Selecciona un producto para comenzar.
          </td>
        </tr>
      `;
    } else {
      cuerpoTicket.innerHTML = carrito
        .map((item, indice) => {
          const tipoTexto = item.tipoOperacion === "venta" ? "VENTA" : "COMPRA";
          const claseTipo =
            item.tipoOperacion === "venta"
              ? "badge-neutro badge-solido"
              : "badge-neutro";

          return `
            <tr>
              <td>
                <strong>${this.escaparHtml(item.nombre)}</strong>
                <span class="detalle-secundario">${
                  item.esExentoIVA ? "Exento" : "IVA 16%"
                }</span>
              </td>
              <td><span class="${claseTipo}">${tipoTexto}</span></td>
              <td class="celda-numero">${item.cantidad} ${item.unidad}</td>
              <td class="celda-numero">$${item.precioUSD.toFixed(2)}</td>
              <td class="celda-numero">$${item.ivaUSD.toFixed(2)}</td>
              <td class="celda-numero"><strong>$${item.totalUSD.toFixed(2)}</strong></td>
              <td class="celda-numero">
                <button type="button" class="btn btn-texto" data-eliminar-indice="${indice}">
                  Quitar
                </button>
              </td>
            </tr>
          `;
        })
        .join("");
    }

    const totalBs = +(resumen.totalUSD * tasaBCV).toFixed(2);
    const lblTotalArticulos = document.getElementById("lbl-total-articulos");
    const lblSubtotalUsd = document.getElementById("lbl-subtotal-usd");
    const lblIvaUsd = document.getElementById("lbl-iva-usd");
    const lblTotalFinal = document.getElementById("lbl-total-final");

    if (lblTotalArticulos) {
      lblTotalArticulos.textContent = String(resumen.totalArticulos);
    }
    if (lblSubtotalUsd) {
      lblSubtotalUsd.textContent = `$${resumen.subtotalUSD.toFixed(2)}`;
    }
    if (lblIvaUsd) {
      lblIvaUsd.textContent = `$${resumen.ivaUSD.toFixed(2)}`;
    }
    if (lblTotalFinal) {
      lblTotalFinal.innerHTML = `$${resumen.totalUSD.toFixed(
        2
      )}<span class="detalle-secundario">Bs ${totalBs.toFixed(2)}</span>`;
    }
  }

  renderizarHistorial(historial: mTransaccion[]): void {
    const cuerpoHistorial = document.getElementById("cuerpo-tabla-historial");
    if (!cuerpoHistorial) return;

    if (historial.length === 0) {
      cuerpoHistorial.innerHTML = `
        <tr>
          <td colspan="6" class="celda-vacia">
            No hay transacciones registradas todavía.
          </td>
        </tr>
      `;
      return;
    }

    const filas: string[] = [];
    for (let i = historial.length - 1; i >= 0; i--) {
      const tx = historial[i];
      const claseBadge =
        tx.tipo() === "venta" ? "badge-neutro badge-solido" : "badge-neutro";

      const detalleHtml =
        tx.detalle.length > 0
          ? tx.detalle.map((d) => this.escaparHtml(d)).join("<br>")
          : "Sin detalle";

      filas.push(`
        <tr>
          <td><strong>${this.escaparHtml(tx.ticket)}</strong></td>
          <td>${this.escaparHtml(tx.fecha)}</td>
          <td>
            ${this.escaparHtml(tx.contraparte)}
            <span class="detalle-secundario">Op: ${this.escaparHtml(tx.usuario)}</span>
          </td>
          <td>
            <span class="${claseBadge}">${tx.etiquetaTipo()}</span>
            <span class="detalle-secundario">${detalleHtml}</span>
          </td>
          <td class="celda-numero">$${tx.ivaUSD.toFixed(2)}</td>
          <td class="celda-numero"><strong>$${tx.totalUSD.toFixed(2)}</strong></td>
        </tr>
      `);
    }

    cuerpoHistorial.innerHTML = filas.join("");
  }

  renderizarDashboard(
    totalVentasUSD: number,
    totalComprasUSD: number,
    totalStock: number,
    tasaBCV: number,
    alertas: mProducto[]
  ): void {
    const dashVentas = document.getElementById("dash-ventas");
    const dashVentasBs = document.getElementById("dash-ventas-bs");
    const dashCompras = document.getElementById("dash-compras");
    const dashStock = document.getElementById("dash-stock");
    const dashAlertas = document.getElementById("dash-alertas");

    if (dashVentas) dashVentas.textContent = `$${totalVentasUSD.toFixed(2)}`;
    if (dashVentasBs) {
      dashVentasBs.textContent = `Equivalente: Bs ${(
        totalVentasUSD * tasaBCV
      ).toFixed(2)}`;
    }
    if (dashCompras) dashCompras.textContent = `$${totalComprasUSD.toFixed(2)}`;
    if (dashStock) dashStock.textContent = String(totalStock);

    if (dashAlertas) {
      if (alertas.length === 0) {
        dashAlertas.innerHTML =
          '<li class="sin-alertas">Todo el inventario se encuentra sobre el umbral mínimo.</li>';
      } else {
        dashAlertas.innerHTML = alertas
          .map(
            (prod) => `
              <li>
                <span>${this.escaparHtml(prod.nombre)}</span>
                <span class="badge-neutro badge-solido">Quedan ${prod.formatearCantidad()}</span>
              </li>
            `
          )
          .join("");
      }
    }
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

  onAgregarAlTicket(callback: (datos: iDatosAgregarTicket) => void): void {
    this.btnAgregarAlTicket?.addEventListener("click", () => {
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
        selectTipo.value === "compra" ? "compra" : "venta";

      callback({
        codigo: selectProducto.value,
        cantidad: parseFloat(inputCantidad.value),
        tipoOperacion,
      });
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

  onProcesarTicket(callback: () => void): void {
    this.btnProcesarTicket?.addEventListener("click", callback);
  }

  onCancelarTicket(callback: () => void): void {
    this.btnCancelarTicket?.addEventListener("click", callback);
  }
}