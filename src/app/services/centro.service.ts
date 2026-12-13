import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CentroSalud, HorarioSalud } from '../models/centro.model';

@Injectable({
  providedIn: 'root',
})
export class CentroService {
  private apiUrl = 'http://localhost:5193/api';

  constructor(private http: HttpClient) {}

  // GET /api/CentroSalud (anonimo)
  obtenerCentros(): Observable<CentroSalud[]> {
    return this.http.get<CentroSalud[]>(`${this.apiUrl}/CentroSalud`);
  }

  // GET /api/HorariosSalud/centro/{id} (anonimo)
  obtenerHorariosPorCentro(idCentro: string): Observable<HorarioSalud[]> {
    return this.http.get<HorarioSalud[]>(`${this.apiUrl}/HorariosSalud/centro/${idCentro}`);
  }
}
