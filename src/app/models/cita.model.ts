export interface Cita {
  id: string;
  idPaciente: string;
  idCentro: string;
  servicio: string;
  fechaCita: string;
  estadoCita: string;
  motivoEstado: string;
  fechaRegistro: string;
  fechaModificacion: string;
  actualizadaPor: string;
}

export interface CitaDto {
  idCentro: string;
  servicio: string;
  fecha: string;
}

export interface CancelarCita {
  justificacion: string;
}

export interface ReprogramarCita {
  nuevaFecha: string;
  justificacion: string;
}

export const EstadosCita = {
  Programada: 'Programada',
  Atendida: 'Atendida',
  Cancelada: 'Cancelada',
  NoAsistio: 'NoAsistio',
} as const;
