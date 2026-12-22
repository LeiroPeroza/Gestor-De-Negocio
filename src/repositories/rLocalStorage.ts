import {
  iDatosNegocio,
  iRepositorio,
  iResultadoOperacion,
} from "../interfaces/iRepositorio.js";
import { iProductoSerializado } from "../interfaces/iProducto.js";
import {
  iDatosEncabezadoTicket,
  iItemCarrito,
  iTransaccionSerializada,
} from "../interfaces/iTransaccion.js";

const KEY_PRODUCTOS = "bodega_datos";
const KEY_HISTORIAL = "historialTransacciones";
const KEY_TASA_BCV = "bodega_ultima_tasa";

export class rLocalStorage implements iRepositorio {
  readonly modo = "local" as const;

  async cargarDatosNegocio(): Promise<iDatosNegocio> {
    let productos: iProductoSerializado[] = [];
    let transacciones: iTransaccionSerializada[] = [];
    let tasaBCV = 0;
    let tieneTasaBCV = false;

    const tasaGuardada = localStorage.getItem(KEY_TASA_BCV);
    if (tasaGuardada && +tasaGuardada > 0) {
      tasaBCV = +tasaGuardada;
      tieneTasaBCV = true;
    }

    try {
      const rawProductos = localStorage.getItem(KEY_PRODUCTOS);
      if (rawProductos) {
        const parsed: unknown = JSON.parse(rawProductos);
        if (Array.isArray(parsed)) {
          productos = parsed as iProductoSerializado[];
        }
      }
    } catch {
      productos = [];
    }

    try {
      const rawHistorial = localStorage.getItem(KEY_HISTORIAL);
      if (rawHistorial) {
        const parsed: unknown = JSON.parse(rawHistorial);
        if (Array.isArray(parsed)) {
          transacciones = parsed as iTransaccionSerializada[];
        }
      }
    } catch {
      transacciones = [];
    }

    return { productos, transacciones, tasaBCV, tieneTasaBCV };
  }

  async guardarProducto(
    _producto: iProductoSerializado,
    esEdicion: boolean
  ): Promise<iResultadoOperacion> {
    // La persistencia de lista completa la realiza mInventario en modo local.
    return {
      ok: true,
      mensaje: esEdicion
        ? "Artículo actualizado localmente."
        : "Artículo agregado localmente.",
    };
  }

  async eliminarProducto(_codigo: string): Promise<iResultadoOperacion> {
    return { ok: true, mensaje: "Artículo eliminado localmente." };
  }

  async registrarTransaccion(
    _encabezado: iDatosEncabezadoTicket,
    _items: iItemCarrito[],
    _tasaBCV: number
  ): Promise<iResultadoOperacion> {
    return { ok: true, mensaje: "Transacción registrada localmente." };
  }

  async guardarTasaBCV(tasa: number): Promise<iResultadoOperacion> {
    if (!Number.isNaN(tasa) && tasa > 0) {
      localStorage.setItem(KEY_TASA_BCV, String(tasa));
    }
    return { ok: true, mensaje: "Tasa guardada localmente." };
  }

  async sincronizarPendientes(): Promise<{
    procesadas: number;
    pendientes: number;
  }> {
    return { procesadas: 0, pendientes: 0 };
  }

  contarPendientes(): number {
    return 0;
  }
}
