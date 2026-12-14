import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { NuevoUsuario, Usuario } from '../models/usuario.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class UsuarioService {
  private apiUrl = 'http://localhost:5193/api/Users';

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

  // GET /api/Users  (administrador)
  obtenerUsuarios(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.apiUrl, { headers: this.getHeaders() });
  }

  // PUT /api/Users/{id}/role  (administrador)
  cambiarRol(id: string, role: string): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(
      `${this.apiUrl}/${id}/role`,
      { role },
      { headers: this.getHeaders() },
    );
  }

  // PATCH /api/Users/{id}/status  (administrador)
  cambiarEstado(id: string, isActive: boolean): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(
      `${this.apiUrl}/${id}/status`,
      { isActive },
      { headers: this.getHeaders() },
    );
  }

  // POST /api/Users  (administrador)
  crearUsuario(dto: NuevoUsuario): Observable<Usuario> {
    return this.http.post<Usuario>(this.apiUrl, dto, { headers: this.getHeaders() });
  }
}
