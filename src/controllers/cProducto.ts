import { iDatosProducto, iProducto } from "../interfaces/iProducto.js";
import { mInventario } from "../models/mInventario.js";
import { mProducto } from "../models/mProducto.js";
import { mProductoPeso } from "../models/mProductoPeso.js";
import { mProductoUnidad } from "../models/mProductoUnidad.js";

export class cProducto {
  private modelo: mInventario;
  private vista: iProducto;
  private alGuardar: (mensaje: string) => void;

  constructor(
    modelo: mInventario,
    vista: iProducto,
    alGuardar: (mensaje: string) => void
  ) {
    this.modelo = modelo;
    this.vista = vista;
    this.alGuardar = alGuardar;

    this.vista.onGuardar((datos, codigoEdicion) =>
      this.guardarProducto(datos, codigoEdicion)
    );
  }

  abrirEdicion(codigo: string): void {
    const producto = this.modelo.buscarProducto(codigo);
    if (!producto) return;
    this.vista.abrirEdicion(producto.toJSON());
  }

  private guardarProducto(
    datos: iDatosProducto,
    codigoEdicion: string | null
  ): void {
    this.vista.limpiarError();

    if (!datos.nombre) {
      this.vista.mostrarError(
        "Ingresa el nombre del artículo antes de guardar."
      );
      return;
    }

    if (Number.isNaN(datos.precioUSD) || datos.precioUSD <= 0) {
      this.vista.mostrarError("El precio en USD debe ser mayor a cero.");
      return;
    }

    if (
      datos.tipo === "peso" &&
      (Number.isNaN(datos.pesoMinimoKg) || datos.pesoMinimoKg <= 0)
    ) {
      this.vista.mostrarError(
        "El peso mínimo de venta debe ser mayor a 0 kg (ej: 0.05)."
      );
      return;
    }

    const codigo = codigoEdicion ?? `PROD-${Date.now()}`;
    const producto: mProducto =
      datos.tipo === "peso"
        ? new mProductoPeso({
            codigo,
            nombre: datos.nombre,
            cantidad: datos.cantidad,
            precioUSD: datos.precioUSD,
            esExentoIVA: datos.esExentoIVA,
            pesoMinimoKg: datos.pesoMinimoKg,
          })
        : new mProductoUnidad({
            codigo,
            nombre: datos.nombre,
            cantidad: datos.cantidad,
            precioUSD: datos.precioUSD,
            esExentoIVA: datos.esExentoIVA,
          });

    if (!producto.validarCantidad(datos.cantidad, true)) {
      const msg =
        datos.tipo === "unidad"
          ? "Para artículos por unidad, el stock debe ser un número entero mayor o igual a 0."
          : "Para artículos por peso, el stock debe ser un número válido mayor o igual a 0.";
      this.vista.mostrarError(msg);
      return;
    }

    if (codigoEdicion !== null) {
      const resultado = this.modelo.actualizarProducto(codigoEdicion, producto);
      if (!resultado.ok) {
        this.vista.mostrarError(resultado.mensaje);
        return;
      }
      this.vista.limpiar();
      this.vista.cerrar();
      this.alGuardar(resultado.mensaje);
      return;
    }

    this.modelo.agregarProducto(producto);
    this.vista.limpiar();
    this.vista.cerrar();
    this.alGuardar(
      `Producto "${producto.nombre}" agregado al inventario (${producto.etiquetaFiscal()}).`
    );
  }
}