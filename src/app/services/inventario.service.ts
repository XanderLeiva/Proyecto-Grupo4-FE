import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Inventario, EntradaInventario, NuevoStock } from '../models/inventario.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class InventarioService {
  private apiUrl = 'http://localhost:5193/api/Inventario';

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

  // POST /api/Inventario/Entrada  (personal de salud)
  registrarEntrada(dto: EntradaInventario): Observable<Inventario> {
    return this.http.post<Inventario>(`${this.apiUrl}/Entrada`, dto, {
      headers: this.getHeaders(),
    });
  }

  // GET /api/Inventario  (personal de salud)
  obtenerTodos(): Observable<Inventario[]> {
    return this.http.get<Inventario[]>(this.apiUrl, {
      headers: this.getHeaders(),
    });
  }

  // GET /api/Inventario/{id}  (personal de salud)
  obtenerPorId(id: string): Observable<Inventario> {
    return this.http.get<Inventario>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders(),
    });
  }

  // GET /api/Inventario/Bajo-Stock  (personal de salud)
  obtenerBajoStock(): Observable<Inventario[]> {
    return this.http.get<Inventario[]>(`${this.apiUrl}/Bajo-Stock`, {
      headers: this.getHeaders(),
    });
  }

  // GET /api/Inventario/Proximos-Vencer  (personal de salud)
  obtenerProximosVencer(): Observable<Inventario[]> {
    return this.http.get<Inventario[]>(`${this.apiUrl}/Proximos-Vencer`, {
      headers: this.getHeaders(),
    });
  }

  // PUT /api/Inventario/{id}/stock  (personal de salud)
  actualizarStock(id: string, dto: NuevoStock): Observable<Inventario> {
    return this.http.put<Inventario>(`${this.apiUrl}/${id}/stock`, dto, {
      headers: this.getHeaders(),
    });
  }
}
