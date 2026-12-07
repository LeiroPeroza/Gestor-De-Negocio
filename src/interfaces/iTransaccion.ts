export type TipoOperacion = "venta" | "compra";
export type TipoTransaccion = "venta" | "compra" | "mixta";
export type FiltroTipoTransaccion = "todos" | TipoTransaccion;

export interface iItemCarrito {
  codigo: string;
  nombre: string;
  precioCompraUSD: number;
  precioUSD: number;
  cantidad: number;
  unidad: string;
  tipoOperacion: TipoOperacion;
  esExentoIVA: boolean;
  subtotalUSD: number;
  ivaUSD: number;
  totalUSD: number;
  gananciaUSD: number;
}

export interface iResumenCarrito {
  totalArticulos: number;
  subtotalUSD: number;
  ivaUSD: number;
  totalUSD: number;
  gananciaUSD: number;
}

export interface iDatosEncabezadoTicket {
  contraparte: string;
  usuario: string;
  fecha: string;
}

export interface iFiltrosHistorial {
  texto: string;
  tipo: FiltroTipoTransaccion;
  fecha: string;
}

export interface iTransaccionSerializada {
  ticket: string;
  fecha: string;
  contraparte: string;
  usuario: string;
  tipo: TipoTransaccion;
  subtotalUSD: number;
  ivaUSD: number;
  gananciaUSD: number;
  totalVentasUSD: number;
  totalComprasUSD: number;
  totalMovimientoUSD: number;
  detalle: string[];
}