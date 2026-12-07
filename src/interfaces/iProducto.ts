export type TipoProducto = "unidad" | "peso";
export type FiltroTipoProducto = "todos" | TipoProducto;
export type FiltroFiscal = "todos" | "exento" | "gravado";
export type FiltroStock = "todos" | "bajo" | "agotado";

export interface iDatosProducto {
  nombre: string;
  cantidad: number;
  precioCompraUSD: number;
  precioVentaUSD: number;
  tipo: TipoProducto;
  esExentoIVA: boolean;
  pesoMinimoKg: number;
}

export interface iProductoSerializado {
  codigo: string;
  nombre: string;
  cantidad: number;
  precioCompraUSD: number;
  precioVentaUSD: number;
  tipo: TipoProducto;
  esExentoIVA: boolean;
  pesoMinimoKg?: number;
}

export interface iFiltrosInventario {
  texto: string;
  tipo: FiltroTipoProducto;
  fiscal: FiltroFiscal;
  stock: FiltroStock;
}

export interface iProducto {
  onGuardar(
    callback: (datos: iDatosProducto, codigoEdicion: string | null) => void
  ): void;
  abrir(): void;
  abrirEdicion(producto: iProductoSerializado): void;
  cerrar(): void;
  limpiar(): void;
  mostrarError(mensaje: string): void;
  limpiarError(): void;
}