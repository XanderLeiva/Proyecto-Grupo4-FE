import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Cita, CitaDto, CancelarCita, ReprogramarCita } from '../models/cita.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class CitaService {
  private apiUrl = 'http://localhost:5193/api/Cita';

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

  // POST /api/Cita  (paciente)
  solicitar(dto: CitaDto): Observable<Cita> {
    return this.http.post<Cita>(this.apiUrl, dto, {
      headers: this.getHeaders(),
    });
  }

  // GET /api/Cita/Mis-Citas  (paciente)
  obtenerMisCitas(): Observable<Cita[]> {
    return this.http.get<Cita[]>(`${this.apiUrl}/Mis-Citas`, {
      headers: this.getHeaders(),
    });
  }

  // GET /api/Cita/Agenda?fecha=yyyy-MM-dd  (personal de salud)
  obtenerAgenda(fecha: string): Observable<Cita[]> {
    return this.http.get<Cita[]>(`${this.apiUrl}/Agenda`, {
      headers: this.getHeaders(),
      params: new HttpParams().set('fecha', fecha),
    });
  }

  // PUT /api/Cita/{id}/cancelar  (paciente o personal de salud)
  cancelar(id: string, dto: CancelarCita): Observable<Cita> {
    return this.http.put<Cita>(`${this.apiUrl}/${id}/cancelar`, dto, {
      headers: this.getHeaders(),
    });
  }

  // PUT /api/Cita/{id}/reprogramar  (personal de salud)
  reprogramar(id: string, dto: ReprogramarCita): Observable<Cita> {
    return this.http.put<Cita>(`${this.apiUrl}/${id}/reprogramar`, dto, {
      headers: this.getHeaders(),
    });
  }

  // PUT /api/Cita/{id}/atendida  (personal de salud)
  marcarAtendida(id: string): Observable<Cita> {
    return this.http.put<Cita>(
      `${this.apiUrl}/${id}/atendida`,
      {},
      {
        headers: this.getHeaders(),
      },
    );
  }

  // PUT /api/Cita/{id}/inasistencia  (personal de salud)
  marcarInasistencia(id: string): Observable<Cita> {
    return this.http.put<Cita>(
      `${this.apiUrl}/${id}/inasistencia`,
      {},
      {
        headers: this.getHeaders(),
      },
    );
  }
}
