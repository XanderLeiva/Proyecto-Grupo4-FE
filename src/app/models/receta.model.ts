export interface Receta {
  id: string;
  idCita: string;
  idPaciente: string;
  idCentro: string;
  idMedicamento: string;
  cantidad: number;
  entregado: number;
  estado: string;
  fechaRegistro: string;
}

export interface CrearReceta {
  idCita: string;
  idPaciente: string;
  idMedicamento: string;
  cantidad: number;
}

export const EstadosReceta = {
  Pendiente: 'Pendiente',
  Parcial: 'Parcial',
  Entregada: 'Entregada',
  Cancelada: 'Cancelada',
} as const;
