export interface ServicioSalud {
  id: string;
  centroSaludId: string;
  nombre: string;
  descripcion: string;
  estaActivo: boolean;
}

export interface CrearServicioSaludDto {
  id?: string;
  centroSaludId: string;
  nombre: string;
  descripcion: string;
  estaActivo: boolean;
}
