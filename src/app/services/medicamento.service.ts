import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Medicamento, CrearMedicamento } from '../models/medicamento.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class MedicamentoService {
  private apiUrl = 'http://localhost:5193/api/Medicamento';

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

  // POST /api/Medicamento  (personal de salud)
  registrar(dto: CrearMedicamento): Observable<Medicamento> {
    return this.http.post<Medicamento>(this.apiUrl, dto, {
      headers: this.getHeaders(),
    });
  }

  // GET /api/Medicamento  (personal de salud)
  obtenerTodos(): Observable<Medicamento[]> {
    return this.http.get<Medicamento[]>(this.apiUrl, {
      headers: this.getHeaders(),
    });
  }

  // GET /api/Medicamento/{id}  (personal de salud)
  obtenerPorId(id: string): Observable<Medicamento> {
    return this.http.get<Medicamento>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders(),
    });
  }
}
