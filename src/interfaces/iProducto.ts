export type TipoProducto = "unidad" | "peso";

export interface iDatosProducto {
  nombre: string;
  cantidad: number;
  precioUSD: number;
  tipo: TipoProducto;
  esExentoIVA: boolean;
  pesoMinimoKg: number;
}

export interface iProductoSerializado {
  codigo: string;
  nombre: string;
  cantidad: number;
  precioUSD: number;
  tipo: TipoProducto;
  esExentoIVA: boolean;
  pesoMinimoKg?: number;
}

export interface iProducto {
  onGuardar(callback: (datos: iDatosProducto) => void): void;
  abrir(): void;
  cerrar(): void;
  limpiar(): void;
  mostrarError(mensaje: string): void;
  limpiarError(): void;
}