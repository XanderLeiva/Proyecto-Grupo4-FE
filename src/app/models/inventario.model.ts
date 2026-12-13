export interface Inventario {
  id: string;
  idCentro: string;
  idMedicamento: string;
  lote: string;
  fechaVencimiento: string;
  stock: number;
  nivelMinimo: number;
  fechaRegistro: string;
}

export interface EntradaInventario {
  idMedicamento: string;
  lote: string;
  fechaVencimiento: string;
  cantidad: number;
  nivelMinimo: number;
}

export interface NuevoStock {
  nuevoStock: number;
  justificacion?: string;
}
