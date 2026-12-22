import { iProductoSerializado } from "./iProducto.js";
import {
  iDatosEncabezadoTicket,
  iItemCarrito,
  iTransaccionSerializada,
} from "./iTransaccion.js";

export type ModoRepositorio = "local" | "nube";

export interface iDatosNegocio {
  productos: iProductoSerializado[];
  transacciones: iTransaccionSerializada[];
  tasaBCV: number;
  tieneTasaBCV: boolean;
  desdeCache?: boolean;
}

export interface iResultadoOperacion {
  ok: boolean;
  mensaje: string;
  enColaOffline?: boolean;
  ticket?: string;
}

export interface iPerfilNube {
  id: string;
  empresaId: string;
  empresaNombre: string;
  nombre: string;
  correo: string;
  rol: "ADMIN" | "OPERADOR";
  cajaAsignada: string;
  activo: boolean;
}

export interface iInvitacionOperador {
  id: string;
  correo: string;
  nombre: string;
  rol: "ADMIN" | "OPERADOR";
  cajaAsignada: string;
  aceptada: boolean;
}

export interface iRepositorio {
  readonly modo: ModoRepositorio;
  cargarDatosNegocio(): Promise<iDatosNegocio>;
  guardarProducto(
    producto: iProductoSerializado,
    esEdicion: boolean
  ): Promise<iResultadoOperacion>;
  eliminarProducto(codigo: string): Promise<iResultadoOperacion>;
  registrarTransaccion(
    encabezado: iDatosEncabezadoTicket,
    items: iItemCarrito[],
    tasaBCV: number
  ): Promise<iResultadoOperacion>;
  guardarTasaBCV(tasa: number): Promise<iResultadoOperacion>;
  sincronizarPendientes(): Promise<{ procesadas: number; pendientes: number }>;
  contarPendientes(): number;
  migrarDatosLocalesANube?(): Promise<iResultadoOperacion>;
}
