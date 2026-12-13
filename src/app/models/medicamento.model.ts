export interface Medicamento {
  id: string;
  nombre: string;
  dosis: number;
  descripcion: string;
  fechaRegistro: string;
}

export interface CrearMedicamento {
  nombre: string;
  dosis: number;
  descripcion: string;
}
