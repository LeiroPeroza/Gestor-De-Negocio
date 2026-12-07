export class vProducto {
    modal = document.getElementById("modal-producto");
    tituloModal = document.getElementById("titulo-modal-producto");
    btnNuevo = document.getElementById("btn-nuevo-producto");
    btnCerrar = document.getElementById("btn-cerrar-modal");
    btnGuardar = document.getElementById("btn-guardar-producto");
    cajaError = document.getElementById("error-modal-producto");
    inputNombre = document.getElementById("input-nombre");
    selectTipo = document.getElementById("input-tipo-producto");
    grupoPesoMinimo = document.getElementById("grupo-peso-minimo");
    inputPesoMinimo = document.getElementById("input-peso-minimo");
    lblCantidad = document.getElementById("lbl-input-cantidad");
    inputCantidad = document.getElementById("input-cantidad");
    lblPrecioCompra = document.getElementById("lbl-input-precio-compra");
    inputPrecioCompra = document.getElementById("input-precio-compra");
    lblPrecioVenta = document.getElementById("lbl-input-precio-venta");
    inputPrecioVenta = document.getElementById("input-precio-venta");
    previewMargen = document.getElementById("preview-margen-producto");
    inputExentoIVA = document.getElementById("input-exento-iva");
    codigoEdicion = null;
    constructor() {
        this.registrarEventosModal();
    }
    registrarEventosModal() {
        this.btnNuevo?.addEventListener("click", () => this.abrir());
        this.btnCerrar?.addEventListener("click", () => {
            this.cerrar();
            this.limpiar();
        });
        this.modal?.addEventListener("click", (e) => {
            if (e.target === this.modal) {
                this.cerrar();
                this.limpiar();
            }
        });
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && this.modal && !this.modal.hidden) {
                this.cerrar();
                this.limpiar();
            }
        });
        this.selectTipo?.addEventListener("change", () => {
            this.actualizarCamposPorTipo();
            this.actualizarPreviewMargen();
        });
        this.inputPrecioCompra?.addEventListener("input", () => this.actualizarPreviewMargen());
        this.inputPrecioVenta?.addEventListener("input", () => this.actualizarPreviewMargen());
    }
    actualizarCamposPorTipo() {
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
    actualizarPreviewMargen() {
        if (!this.previewMargen)
            return;
        const compra = parseFloat(this.inputPrecioCompra?.value ?? "");
        const venta = parseFloat(this.inputPrecioVenta?.value ?? "");
        const unidad = this.selectTipo?.value === "peso" ? "kg" : "und";
        if (Number.isNaN(compra) || Number.isNaN(venta)) {
            this.previewMargen.textContent =
                "Ingresa costo y precio de venta para calcular tu ganancia unitaria.";
            this.previewMargen.classList.remove("es-advertencia");
            return;
        }
        const ganancia = +(venta - compra).toFixed(2);
        const porcentaje = compra > 0 ? +((ganancia / compra) * 100).toFixed(1) : 0;
        if (ganancia <= 0) {
            const signo = ganancia < 0 ? "-" : "";
            this.previewMargen.textContent = `Aviso: el precio de venta no supera el costo (${signo}$${Math.abs(ganancia).toFixed(2)} / ${unidad}).`;
            this.previewMargen.classList.add("es-advertencia");
            return;
        }
        const textoPorcentaje = compra > 0 ? ` (+${porcentaje.toFixed(1)}% sobre costo)` : "";
        this.previewMargen.textContent = `Ganancia estimada: $${ganancia.toFixed(2)} / ${unidad}${textoPorcentaje}`;
        this.previewMargen.classList.remove("es-advertencia");
    }
    onGuardar(callback) {
        this.btnGuardar?.addEventListener("click", () => {
            const tipo = this.selectTipo?.value === "peso" ? "peso" : "unidad";
            callback({
                nombre: this.inputNombre?.value.trim() ?? "",
                cantidad: parseFloat(this.inputCantidad?.value ?? ""),
                precioCompraUSD: parseFloat(this.inputPrecioCompra?.value ?? ""),
                precioVentaUSD: parseFloat(this.inputPrecioVenta?.value ?? ""),
                tipo,
                esExentoIVA: Boolean(this.inputExentoIVA?.checked),
                pesoMinimoKg: parseFloat(this.inputPesoMinimo?.value ?? "0.05"),
            }, this.codigoEdicion);
        });
    }
    abrir() {
        this.codigoEdicion = null;
        this.limpiar();
        if (this.tituloModal) {
            this.tituloModal.textContent = "Agregar Nuevo Producto";
        }
        if (this.btnGuardar) {
            this.btnGuardar.textContent = "Guardar";
        }
        if (this.modal)
            this.modal.hidden = false;
        this.inputNombre?.focus();
    }
    abrirEdicion(producto) {
        this.codigoEdicion = producto.codigo;
        this.limpiarError();
        if (this.tituloModal) {
            this.tituloModal.textContent = "Editar Producto";
        }
        if (this.btnGuardar) {
            this.btnGuardar.textContent = "Guardar cambios";
        }
        if (this.inputNombre)
            this.inputNombre.value = producto.nombre;
        if (this.selectTipo)
            this.selectTipo.value = producto.tipo;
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
        if (this.modal)
            this.modal.hidden = false;
        this.inputNombre?.focus();
    }
    cerrar() {
        if (this.modal)
            this.modal.hidden = true;
        this.codigoEdicion = null;
        this.limpiarError();
    }
    limpiar() {
        if (this.inputNombre)
            this.inputNombre.value = "";
        if (this.inputCantidad)
            this.inputCantidad.value = "";
        if (this.inputPrecioCompra)
            this.inputPrecioCompra.value = "";
        if (this.inputPrecioVenta)
            this.inputPrecioVenta.value = "";
        if (this.selectTipo)
            this.selectTipo.value = "unidad";
        if (this.inputPesoMinimo)
            this.inputPesoMinimo.value = "0.05";
        if (this.inputExentoIVA)
            this.inputExentoIVA.checked = false;
        this.actualizarCamposPorTipo();
        this.actualizarPreviewMargen();
        this.limpiarError();
    }
    mostrarError(mensaje) {
        if (!this.cajaError)
            return;
        this.cajaError.textContent = mensaje;
        this.cajaError.hidden = false;
    }
    limpiarError() {
        if (!this.cajaError)
            return;
        this.cajaError.textContent = "";
        this.cajaError.hidden = true;
    }
}
