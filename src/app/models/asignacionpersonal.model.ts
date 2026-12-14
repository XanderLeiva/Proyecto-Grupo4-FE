export interface AsignacionPersonalSalud {
  id: string;
  centroSaludId: string;
  personalSaludId: string;
  rolEnCentro: string;
  estaActivo: boolean;
}

export interface AsignarPersonalCentroDto {
  centroSaludId: string;
  personalSaludId: string;
  rolEnCentro: string;
  estaActivo: boolean;
}
