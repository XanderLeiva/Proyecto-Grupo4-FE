import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CentroSalud, HorarioSalud } from '../models/centro.model';
import { CrearServicioSaludDto, ServicioSalud } from '../models/serviciosalud.model';
import {
  AsignacionPersonalSalud,
  AsignarPersonalCentroDto,
} from '../models/asignacionpersonal.model';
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

  // GET /api/CentroSalud (anonimo)
  obtenerCentros(): Observable<CentroSalud[]> {
    return this.http.get<CentroSalud[]>(`${this.apiUrl}/CentroSalud`);
  }

  // GET /api/HorariosSalud/centro/{id} (anonimo)
  obtenerHorariosPorCentro(idCentro: string): Observable<HorarioSalud[]> {
    return this.http.get<HorarioSalud[]>(`${this.apiUrl}/HorariosSalud/centro/${idCentro}`);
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

  // HORARIOS (diaSemana en minusculas y con tilde)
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
}
