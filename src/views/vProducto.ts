import {
  iDatosProducto,
  iProducto,
  iProductoSerializado,
  TipoProducto,
} from "../interfaces/iProducto.js";

export class vProducto implements iProducto {
  private modal = document.getElementById(
    "modal-producto"
  ) as HTMLDialogElement | null;
  private formProducto = document.getElementById(
    "form-producto"
  ) as HTMLFormElement | null;
  private tituloModal = document.getElementById("titulo-modal-producto");
  private btnNuevo = document.getElementById("btn-nuevo-producto");
  private btnCerrar = document.getElementById("btn-cerrar-modal");
  private btnGuardar = document.getElementById("btn-guardar-producto");
  private cajaError = document.getElementById("error-modal-producto");
  private focoPrevio: HTMLElement | null = null;

  private inputNombre = document.getElementById(
    "input-nombre"
  ) as HTMLInputElement | null;
  private selectTipo = document.getElementById(
    "input-tipo-producto"
  ) as HTMLSelectElement | null;
  private grupoPesoMinimo = document.getElementById("grupo-peso-minimo");
  private inputPesoMinimo = document.getElementById(
    "input-peso-minimo"
  ) as HTMLInputElement | null;
  private lblCantidad = document.getElementById("lbl-input-cantidad");
  private inputCantidad = document.getElementById(
    "input-cantidad"
  ) as HTMLInputElement | null;
  private lblPrecioCompra = document.getElementById("lbl-input-precio-compra");
  private inputPrecioCompra = document.getElementById(
    "input-precio-compra"
  ) as HTMLInputElement | null;
  private lblPrecioVenta = document.getElementById("lbl-input-precio-venta");
  private inputPrecioVenta = document.getElementById(
    "input-precio-venta"
  ) as HTMLInputElement | null;
  private previewMargen = document.getElementById("preview-margen-producto");
  private inputExentoIVA = document.getElementById(
    "input-exento-iva"
  ) as HTMLInputElement | null;

  private codigoEdicion: string | null = null;

  constructor() {
    this.registrarEventosModal();
  }

  private registrarEventosModal(): void {
    this.btnNuevo?.addEventListener("click", () => this.abrir());

    this.btnCerrar?.addEventListener("click", () => {
      this.cerrar();
      this.limpiar();
    });

    this.modal?.addEventListener("click", (e: MouseEvent) => {
      if (e.target === this.modal) {
        this.cerrar();
        this.limpiar();
      }
    });

    this.modal?.addEventListener("cancel", (e: Event) => {
      e.preventDefault();
      this.cerrar();
      this.limpiar();
    });

    this.selectTipo?.addEventListener("change", () => {
      this.actualizarCamposPorTipo();
      this.actualizarPreviewMargen();
    });

    this.inputPrecioCompra?.addEventListener("input", () =>
      this.actualizarPreviewMargen()
    );
    this.inputPrecioVenta?.addEventListener("input", () =>
      this.actualizarPreviewMargen()
    );
  }

  private actualizarCamposPorTipo(): void {
    const esPeso = this.selectTipo?.value === "peso";

    if (this.grupoPesoMinimo) {
      this.grupoPesoMinimo.hidden = !esPeso;
    }

    if (this.lblCantidad) {
      this.lblCantidad.textContent = esPeso
        ? "Stock disponible (kg)"
        : "Stock disponible (unidades)";
    }

    if (this.inputCantidad) {
      this.inputCantidad.step = esPeso ? "0.05" : "1";
      this.inputCantidad.placeholder = esPeso ? "Ej: 5.50" : "Ej: 20";
    }

    if (this.lblPrecioCompra) {
      this.lblPrecioCompra.textContent = esPeso
        ? "Costo por kg (USD)"
        : "Precio de compra (USD)";
    }

    if (this.lblPrecioVenta) {
      this.lblPrecioVenta.textContent = esPeso
        ? "Venta por kg (USD)"
        : "Precio de venta (USD)";
    }
  }

  private actualizarPreviewMargen(): void {
    if (!this.previewMargen) return;

    const compra = parseFloat(this.inputPrecioCompra?.value ?? "");
    const venta = parseFloat(this.inputPrecioVenta?.value ?? "");
    const unidad = this.selectTipo?.value === "peso" ? "kg" : "und";

    if (Number.isNaN(compra) || Number.isNaN(venta)) {
      this.previewMargen.textContent =
        "Ingresa costo y precio de venta para calcular la ganancia unitaria";
      this.previewMargen.classList.remove("es-advertencia", "es-positivo");
      return;
    }

    const ganancia = +(venta - compra).toFixed(2);
    const porcentaje =
      compra > 0 ? +((ganancia / compra) * 100).toFixed(1) : 0;

    if (ganancia <= 0) {
      const signo = ganancia < 0 ? "-" : "";
      this.previewMargen.textContent = `Aviso: el precio de venta no supera el costo (${signo}$${Math.abs(
        ganancia
      ).toFixed(2)} / ${unidad})`;
      this.previewMargen.classList.add("es-advertencia");
      this.previewMargen.classList.remove("es-positivo");
      return;
    }

    const textoPorcentaje =
      compra > 0 ? ` (+${porcentaje.toFixed(1)}% sobre costo)` : "";
    this.previewMargen.textContent = `Ganancia estimada: $${ganancia.toFixed(
      2
    )} / ${unidad}${textoPorcentaje}`;
    this.previewMargen.classList.remove("es-advertencia");
    this.previewMargen.classList.add("es-positivo");
  }

  onGuardar(
    callback: (datos: iDatosProducto, codigoEdicion: string | null) => void
  ): void {
    const manejar = (e: Event): void => {
      e.preventDefault();
      const tipo: TipoProducto =
        this.selectTipo?.value === "peso" ? "peso" : "unidad";

      callback(
        {
          nombre: this.inputNombre?.value.trim() ?? "",
          cantidad: parseFloat(this.inputCantidad?.value ?? ""),
          precioCompraUSD: parseFloat(this.inputPrecioCompra?.value ?? ""),
          precioVentaUSD: parseFloat(this.inputPrecioVenta?.value ?? ""),
          tipo,
          esExentoIVA: Boolean(this.inputExentoIVA?.checked),
          pesoMinimoKg: parseFloat(this.inputPesoMinimo?.value ?? "0.05"),
        },
        this.codigoEdicion
      );
    };

    if (this.formProducto) {
      this.formProducto.addEventListener("submit", manejar);
    } else {
      this.btnGuardar?.addEventListener("click", manejar);
    }
  }

  abrir(): void {
    this.codigoEdicion = null;
    this.limpiar();
    if (this.tituloModal) {
      this.tituloModal.textContent = "Nuevo producto";
    }
    if (this.btnGuardar) {
      this.btnGuardar.textContent = "Guardar";
    }
    if (this.modal && !this.modal.open) {
      this.focoPrevio = document.activeElement as HTMLElement | null;
      this.modal.showModal();
    }
    this.inputNombre?.focus();
  }

  abrirEdicion(producto: iProductoSerializado): void {
    this.codigoEdicion = producto.codigo;
    this.limpiarError();

    if (this.tituloModal) {
      this.tituloModal.textContent = "Editar producto";
    }
    if (this.btnGuardar) {
      this.btnGuardar.textContent = "Guardar cambios";
    }

    if (this.inputNombre) this.inputNombre.value = producto.nombre;
    if (this.selectTipo) this.selectTipo.value = producto.tipo;
    if (this.inputPesoMinimo) {
      this.inputPesoMinimo.value = String(producto.pesoMinimoKg ?? 0.05);
    }
    if (this.inputCantidad) {
      this.inputCantidad.value = String(producto.cantidad);
    }
    if (this.inputPrecioCompra) {
      this.inputPrecioCompra.value = String(producto.precioCompraUSD);
    }
    if (this.inputPrecioVenta) {
      this.inputPrecioVenta.value = String(producto.precioVentaUSD);
    }
    if (this.inputExentoIVA) {
      this.inputExentoIVA.checked = producto.esExentoIVA;
    }

    this.actualizarCamposPorTipo();
    this.actualizarPreviewMargen();
    if (this.modal && !this.modal.open) {
      this.focoPrevio = document.activeElement as HTMLElement | null;
      this.modal.showModal();
    }
    this.inputNombre?.focus();
  }

  cerrar(): void {
    if (this.modal?.open) {
      this.modal.close();
    }
    this.codigoEdicion = null;
    this.limpiarError();
    this.focoPrevio?.focus();
    this.focoPrevio = null;
  }

  limpiar(): void {
    if (this.inputNombre) this.inputNombre.value = "";
    if (this.inputCantidad) this.inputCantidad.value = "";
    if (this.inputPrecioCompra) this.inputPrecioCompra.value = "";
    if (this.inputPrecioVenta) this.inputPrecioVenta.value = "";
    if (this.selectTipo) this.selectTipo.value = "unidad";
    if (this.inputPesoMinimo) this.inputPesoMinimo.value = "0.05";
    if (this.inputExentoIVA) this.inputExentoIVA.checked = false;
    this.actualizarCamposPorTipo();
    this.actualizarPreviewMargen();
    this.limpiarError();
  }

  mostrarError(mensaje: string): void {
    if (!this.cajaError) return;
    this.cajaError.textContent = mensaje;
    this.cajaError.hidden = false;
  }

  limpiarError(): void {
    if (!this.cajaError) return;
    this.cajaError.textContent = "";
    this.cajaError.hidden = true;
  }
}