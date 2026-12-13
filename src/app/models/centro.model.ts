export interface CentroSalud {
  id: string;
  nombre: string;
  direccion: string;
  municipio: string;
  departamento: string;
  telefono: string;
  estaActivo: boolean;
}

export interface HorarioSalud {
  id: string;
  centroSaludId: string;
  servicioSaludId: string;
  diaSemana: string;
  horaInicio: string;
  horaFin: string;
  capacidadDiaria: number;
  estaActivo: boolean;
}
