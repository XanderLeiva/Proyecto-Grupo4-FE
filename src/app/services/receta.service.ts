import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Receta, CrearReceta } from '../models/receta.model';
import { Entrega, NuevaEntrega } from '../models/entrega.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class RecetaService {
  private apiUrl = 'http://localhost:5193/api/Receta';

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

  // POST /api/Receta  (personal de salud)
  crear(dto: CrearReceta): Observable<Receta> {
    return this.http.post<Receta>(this.apiUrl, dto, {
      headers: this.getHeaders(),
    });
  }

  // GET /api/Receta  (personal de salud)
  obtenerTodas(): Observable<Receta[]> {
    return this.http.get<Receta[]>(this.apiUrl, {
      headers: this.getHeaders(),
    });
  }

  // GET /api/Receta/{id}  (personal de salud)
  obtenerPorId(id: string): Observable<Receta> {
    return this.http.get<Receta>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders(),
    });
  }

  // GET /api/Receta/Mis-Recetas  (paciente)
  obtenerMisRecetas(): Observable<Receta[]> {
    return this.http.get<Receta[]>(`${this.apiUrl}/Mis-Recetas`, {
      headers: this.getHeaders(),
    });
  }

  // POST /api/Receta/{id}/entregas  (personal de salud)
  registrarEntrega(idReceta: string, dto: NuevaEntrega): Observable<Receta> {
    return this.http.post<Receta>(`${this.apiUrl}/${idReceta}/entregas`, dto, {
      headers: this.getHeaders(),
    });
  }

  // GET /api/Receta/{id}/entregas  (personal de salud)
  obtenerEntregas(idReceta: string): Observable<Entrega[]> {
    return this.http.get<Entrega[]>(`${this.apiUrl}/${idReceta}/entregas`, {
      headers: this.getHeaders(),
    });
  }
}
