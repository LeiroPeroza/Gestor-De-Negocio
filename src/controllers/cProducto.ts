import { iDatosProducto, iProducto } from "../interfaces/iProducto.js";
import { iRepositorio } from "../interfaces/iRepositorio.js";
import { mInventario } from "../models/mInventario.js";
import { mProducto } from "../models/mProducto.js";
import { mProductoPeso } from "../models/mProductoPeso.js";
import { mProductoUnidad } from "../models/mProductoUnidad.js";

export class cProducto {
  private modelo: mInventario;
  private vista: iProducto;
  private repositorio: iRepositorio;
  private alGuardar: (mensaje: string) => void;

  constructor(
    modelo: mInventario,
    vista: iProducto,
    repositorio: iRepositorio,
    alGuardar: (mensaje: string) => void
  ) {
    this.modelo = modelo;
    this.vista = vista;
    this.repositorio = repositorio;
    this.alGuardar = alGuardar;

    this.vista.onGuardar((datos, codigoEdicion) => {
      void this.guardarProducto(datos, codigoEdicion);
    });
  }

  abrirEdicion(codigo: string): void {
    const producto = this.modelo.buscarProducto(codigo);
    if (!producto) return;
    this.vista.abrirEdicion(producto.toJSON());
  }

  private async guardarProducto(
    datos: iDatosProducto,
    codigoEdicion: string | null
  ): Promise<void> {
    this.vista.limpiarError();

    if (!datos.nombre) {
      this.vista.mostrarError(
        "Ingresa el nombre del artículo antes de guardar."
      );
      return;
    }

    if (Number.isNaN(datos.precioCompraUSD) || datos.precioCompraUSD < 0) {
      this.vista.mostrarError(
        "El precio de compra (costo) debe ser un número mayor o igual a 0."
      );
      return;
    }

    if (Number.isNaN(datos.precioVentaUSD) || datos.precioVentaUSD <= 0) {
      this.vista.mostrarError(
        "El precio de venta en USD debe ser mayor a cero."
      );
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
          precioCompraUSD: datos.precioCompraUSD,
          precioVentaUSD: datos.precioVentaUSD,
          esExentoIVA: datos.esExentoIVA,
          pesoMinimoKg: datos.pesoMinimoKg,
        })
        : new mProductoUnidad({
          codigo,
          nombre: datos.nombre,
          cantidad: datos.cantidad,
          precioCompraUSD: datos.precioCompraUSD,
          precioVentaUSD: datos.precioVentaUSD,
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
      const resNube = await this.repositorio.guardarProducto(
        producto.toJSON(),
        true
      );
      if (!resNube.ok) {
        this.vista.mostrarError(resNube.mensaje);
        return;
      }

      const resultado = this.modelo.actualizarProducto(codigoEdicion, producto);
      if (!resultado.ok) {
        this.vista.mostrarError(resultado.mensaje);
        return;
      }
      this.vista.limpiar();
      this.vista.cerrar();
      this.alGuardar(
        this.repositorio.modo === "nube" ? resNube.mensaje : resultado.mensaje
      );
      return;
    }

    const resNube = await this.repositorio.guardarProducto(
      producto.toJSON(),
      false
    );
    if (!resNube.ok) {
      this.vista.mostrarError(resNube.mensaje);
      return;
    }

    this.modelo.agregarProducto(producto);
    this.vista.limpiar();
    this.vista.cerrar();
    this.alGuardar(
      this.repositorio.modo === "nube"
        ? resNube.mensaje
        : `Producto "${producto.nombre}" agregado (Costo $${producto.precioCompraUSD.toFixed(
            2
          )} / Venta $${producto.precioVentaUSD.toFixed(2)}).`
    );
  }
}