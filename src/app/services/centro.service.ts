import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CentroSalud, HorarioSalud } from '../models/centro.model';
import { CrearServicioSaludDto, ServicioSalud } from '../models/serviciosalud.model';
import { AsignacionPersonalSalud, AsignarPersonalCentroDto } from '../models/asignacionpersonal.model';
import { AuthService } from './auth.service';

export const DIAS_SEMANA_VALIDOS = [
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábado',
  'domingo',
] as const;

export interface CrearCentroSaludDto {
  nombre: string;
  direccion: string;
  municipio: string;
  departamento: string;
  telefono: string;
}

export interface ActualizarCentroSaludDto extends CrearCentroSaludDto {
  estaActivo: boolean;
}

export function normalizarDiaSemana(dia: string): string {
  return (dia ?? '').trim().toLowerCase();
}

export function obtenerDiaSemanaDesdeFechaISO(fechaStr: string): string {
  const partes = fechaStr.split('-').map(Number);
  if (partes.length === 3 && !partes.some(isNaN)) {
    const fechaLocal = new Date(partes[0], partes[1] - 1, partes[2]);
    const mapa: Record<number, string> = {
      0: 'domingo',
      1: 'lunes',
      2: 'martes',
      3: 'miércoles',
      4: 'jueves',
      5: 'viernes',
      6: 'sábado',
    };
    return mapa[fechaLocal.getDay()] ?? '';
  }
  return '';
}

@Injectable({
  providedIn: 'root',
})
export class CentroService {
  private apiUrl = 'http://localhost:5193/api';

  constructor(
    private http: HttpClient,
    private authService: AuthService,
  ) {}

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }

  // CENTROS DE SALUD
  obtenerCentros(): Observable<CentroSalud[]> {
    return this.http.get<CentroSalud[]>(`${this.apiUrl}/CentroSalud`);
  }

  crearCentro(datos: CrearCentroSaludDto): Observable<{ mensaje: string; id: string }> {
    return this.http.post<{ mensaje: string; id: string }>(
      `${this.apiUrl}/CentroSalud`,
      datos,
      { headers: this.getHeaders() },
    );
  }

  actualizarCentro(id: string, datos: ActualizarCentroSaludDto): Observable<{ mensaje: string }> {
    return this.http.put<{ mensaje: string }>(`${this.apiUrl}/CentroSalud/${id}`, datos, {
      headers: this.getHeaders(),
    });
  }

  desactivarCentro(id: string): Observable<{ mensaje: string }> {
    return this.http.patch<{ mensaje: string }>(
      `${this.apiUrl}/CentroSalud/${id}/desactivar`,
      {},
      { headers: this.getHeaders() },
    );
  }

  reactivarCentro(id: string): Observable<{ mensaje: string }> {
    return this.http.patch<{ mensaje: string }>(
      `${this.apiUrl}/CentroSalud/${id}/reactivar`,
      {},
      { headers: this.getHeaders() },
    );
  }

  eliminarCentro(id: string): Observable<{ mensaje: string }> {
    return this.http.delete<{ mensaje: string }>(`${this.apiUrl}/CentroSalud/${id}`, {
      headers: this.getHeaders(),
    });
  }

  // HORARIOS
  obtenerHorariosPorCentro(idCentro: string): Observable<HorarioSalud[]> {
    return this.http.get<HorarioSalud[]>(`${this.apiUrl}/HorariosSalud/centro/${idCentro}`);
  }

  crearHorario(datos: {
    centroSaludId: string;
    servicioSaludId: string;
    diaSemana: string;
    horaInicio: string;
    horaFin: string;
    capacidadDiaria: number;
    estaActivo?: boolean;
  }): Observable<{ mensaje: string; id: string }> {
    const payload = {
      ...datos,
      diaSemana: normalizarDiaSemana(datos.diaSemana),
      estaActivo: datos.estaActivo ?? true,
    };

    return this.http.post<{ mensaje: string; id: string }>(
      `${this.apiUrl}/HorariosSalud`,
      payload,
      { headers: this.getHeaders() },
    );
  }

  eliminarHorario(id: string): Observable<{ mensaje: string }> {
    return this.http.delete<{ mensaje: string }>(`${this.apiUrl}/HorariosSalud/${id}`, {
      headers: this.getHeaders(),
    });
  }

  // SERVICIOS MEDICOS (coleccion ServiciosMSalud en backend)
  obtenerServiciosPorCentro(centroSaludId: string): Observable<ServicioSalud[]> {
    return this.http.get<ServicioSalud[]>(`${this.apiUrl}/CentroSalud/${centroSaludId}/servicios`);
  }

  crearServicio(datos: CrearServicioSaludDto): Observable<{ mensaje: string; id: string }> {
    return this.http.post<{ mensaje: string; id: string }>(
      `${this.apiUrl}/CentroSalud/servicios`,
      datos,
      { headers: this.getHeaders() },
    );
  }

  actualizarServicio(id: string, datos: CrearServicioSaludDto): Observable<{ mensaje: string }> {
    return this.http.put<{ mensaje: string }>(
      `${this.apiUrl}/CentroSalud/servicios/${id}`,
      datos,
      { headers: this.getHeaders() },
    );
  }

  eliminarServicio(id: string): Observable<{ mensaje: string }> {
    return this.http.delete<{ mensaje: string }>(`${this.apiUrl}/CentroSalud/servicios/${id}`, {
      headers: this.getHeaders(),
    });
  }

  // PERSONAL DE SALUD EN CENTRO
  obtenerPersonalPorCentro(centroSaludId: string): Observable<AsignacionPersonalSalud[]> {
    return this.http.get<AsignacionPersonalSalud[]>(
      `${this.apiUrl}/CentroSalud/${centroSaludId}/personal`,
      { headers: this.getHeaders() },
    );
  }

  asignarPersonal(datos: AsignarPersonalCentroDto): Observable<{ mensaje: string; id: string }> {
    return this.http.post<{ mensaje: string; id: string }>(
      `${this.apiUrl}/CentroSalud/personal`,
      datos,
      { headers: this.getHeaders() },
    );
  }

  removerPersonal(asignacionId: string): Observable<{ mensaje: string }> {
    return this.http.delete<{ mensaje: string }>(
      `${this.apiUrl}/CentroSalud/personal/${asignacionId}`,
      { headers: this.getHeaders() },
    );
  }
}
