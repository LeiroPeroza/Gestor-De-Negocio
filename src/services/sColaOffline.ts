import { iProductoSerializado } from "../interfaces/iProducto.js";
import { iDatosEncabezadoTicket, iItemCarrito } from "../interfaces/iTransaccion.js";

export type TipoOperacionCola =
  | "GUARDAR_PRODUCTO"
  | "ELIMINAR_PRODUCTO"
  | "PROCESAR_TICKET"
  | "ACTUALIZAR_TASA";

export interface iOperacionCola {
  id: string;
  tipo: TipoOperacionCola;
  creadoEn: number;
  payload:
    | {
        producto: iProductoSerializado;
        esEdicion: boolean;
      }
    | {
        codigo: string;
      }
    | {
        encabezado: iDatosEncabezadoTicket;
        items: Array<{ codigo: string; cantidad: number; tipoOperacion: "venta" | "compra" }>;
        tasaBCV: number;
      }
    | {
        tasa: number;
      };
}

const KEY_COLA = "bodega_cola_offline_v1";

export class sColaOffline {
  listar(): iOperacionCola[] {
    try {
      const raw = localStorage.getItem(KEY_COLA);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as iOperacionCola[]) : [];
    } catch {
      return [];
    }
  }

  contar(): number {
    return this.listar().length;
  }

  private guardar(lista: iOperacionCola[]): void {
    localStorage.setItem(KEY_COLA, JSON.stringify(lista));
  }

  encolar(
    tipo: TipoOperacionCola,
    payload: iOperacionCola["payload"]
  ): iOperacionCola {
    const lista = this.listar();
    const nueva: iOperacionCola = {
      id: `OP-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      tipo,
      creadoEn: Date.now(),
      payload,
    };
    lista.push(nueva);
    this.guardar(lista);
    return nueva;
  }

  encolarTicket(
    encabezado: iDatosEncabezadoTicket,
    items: iItemCarrito[],
    tasaBCV: number
  ): iOperacionCola {
    return this.encolar("PROCESAR_TICKET", {
      encabezado,
      items: items.map((i) => ({
        codigo: i.codigo,
        cantidad: i.cantidad,
        tipoOperacion: i.tipoOperacion,
      })),
      tasaBCV,
    });
  }

  async procesar(
    ejecutor: (op: iOperacionCola) => Promise<{ ok: boolean; descartar?: boolean }>
  ): Promise<{ procesadas: number; pendientes: number }> {
    const cola = this.listar();
    if (cola.length === 0) {
      return { procesadas: 0, pendientes: 0 };
    }

    const restantes: iOperacionCola[] = [];
    let procesadas = 0;

    for (let i = 0; i < cola.length; i++) {
      const op = cola[i];
      try {
        const res = await ejecutor(op);
        if (res.ok || res.descartar) {
          procesadas++;
        } else {
          restantes.push(...cola.slice(i));
          break;
        }
      } catch {
        restantes.push(...cola.slice(i));
        break;
      }
    }

    this.guardar(restantes);
    return { procesadas, pendientes: restantes.length };
  }

  limpiar(): void {
    localStorage.removeItem(KEY_COLA);
  }
}
