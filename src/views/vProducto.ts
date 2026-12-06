import {
  iDatosProducto,
  iProducto,
  iProductoSerializado,
  TipoProducto,
} from "../interfaces/iProducto.js";

export class vProducto implements iProducto {
  private modal = document.getElementById("modal-producto");
  private tituloModal = document.getElementById("titulo-modal-producto");
  private btnNuevo = document.getElementById("btn-nuevo-producto");
  private btnCerrar = document.getElementById("btn-cerrar-modal");
  private btnGuardar = document.getElementById("btn-guardar-producto");
  private cajaError = document.getElementById("error-modal-producto");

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
  private lblPrecio = document.getElementById("lbl-input-precio");
  private inputPrecio = document.getElementById(
    "input-precio"
  ) as HTMLInputElement | null;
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

    document.addEventListener("keydown", (e: KeyboardEvent) => {
      if (e.key === "Escape" && this.modal && !this.modal.hidden) {
        this.cerrar();
        this.limpiar();
      }
    });

    this.selectTipo?.addEventListener("change", () =>
      this.actualizarCamposPorTipo()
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

    if (this.lblPrecio) {
      this.lblPrecio.textContent = esPeso
        ? "Precio por kilogramo (USD)"
        : "Precio unitario (USD)";
    }
  }

  onGuardar(
    callback: (datos: iDatosProducto, codigoEdicion: string | null) => void
  ): void {
    this.btnGuardar?.addEventListener("click", () => {
      const tipo: TipoProducto =
        this.selectTipo?.value === "peso" ? "peso" : "unidad";

      callback(
        {
          nombre: this.inputNombre?.value.trim() ?? "",
          cantidad: parseFloat(this.inputCantidad?.value ?? ""),
          precioUSD: parseFloat(this.inputPrecio?.value ?? ""),
          tipo,
          esExentoIVA: Boolean(this.inputExentoIVA?.checked),
          pesoMinimoKg: parseFloat(this.inputPesoMinimo?.value ?? "0.05"),
        },
        this.codigoEdicion
      );
    });
  }

  abrir(): void {
    this.codigoEdicion = null;
    this.limpiar();
    if (this.tituloModal) {
      this.tituloModal.textContent = "Agregar Nuevo Producto";
    }
    if (this.btnGuardar) {
      this.btnGuardar.textContent = "Guardar";
    }
    if (this.modal) this.modal.hidden = false;
    this.inputNombre?.focus();
  }

  abrirEdicion(producto: iProductoSerializado): void {
    this.codigoEdicion = producto.codigo;
    this.limpiarError();

    if (this.tituloModal) {
      this.tituloModal.textContent = "Editar Producto";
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
    if (this.inputPrecio) {
      this.inputPrecio.value = String(producto.precioUSD);
    }
    if (this.inputExentoIVA) {
      this.inputExentoIVA.checked = producto.esExentoIVA;
    }

    this.actualizarCamposPorTipo();
    if (this.modal) this.modal.hidden = false;
    this.inputNombre?.focus();
  }

  cerrar(): void {
    if (this.modal) this.modal.hidden = true;
    this.codigoEdicion = null;
    this.limpiarError();
  }

  limpiar(): void {
    if (this.inputNombre) this.inputNombre.value = "";
    if (this.inputCantidad) this.inputCantidad.value = "";
    if (this.inputPrecio) this.inputPrecio.value = "";
    if (this.selectTipo) this.selectTipo.value = "unidad";
    if (this.inputPesoMinimo) this.inputPesoMinimo.value = "0.05";
    if (this.inputExentoIVA) this.inputExentoIVA.checked = false;
    this.actualizarCamposPorTipo();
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