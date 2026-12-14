import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LoginResponse, RegisterResponse, UserSession } from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = 'http://localhost:5193/api/Auth';

  private apiUrl = 'http://localhost:5193/api/Auth';

  constructor(private http: HttpClient) { }
  constructor(private http: HttpClient) {}

  // POST /api/Auth/register
  register(fullName: string, email: string, password: string): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.apiUrl}/register`, {
      fullName,
      email,
      password,
    });
  }

  // POST /api/Auth/login
  login(email: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, {
      email,
      password,
    });
  }

  saveToken(token: string): void {
    localStorage.setItem('token', token);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  logout(): void {
    localStorage.removeItem('token');
  }

  isLoggedIn(): boolean {
    return this.getToken() !== null;
  }

  private decodePayload(): Record<string, any> | null {
    const token = this.getToken();
    if (!token) return null;
    try {
      const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(atob(base64));
    } catch {
      return null;
    }
  }

  getRol(): string | null {
    const payload = this.decodePayload();
    if (!payload) return null;
    return (
      payload['role'] ??
      payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ??
      null
    );
  }

  getIdCentro(): string | null {
    const payload = this.decodePayload();
    if (!payload) return null;
    const value = payload['idCentro'];
    return typeof value === 'string' && value.length > 0 ? value : null;
  }

  getUserSession(): UserSession | null {
    const payload = this.decodePayload();
    if (!payload) return null;

    return {
      id:
        payload['nameid'] ??
        payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] ??
        '',
      fullName:
        payload['unique_name'] ??
        payload['name'] ??
        payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] ??
        '',
      email:
        payload['email'] ??
        payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] ??
        '',
      role: this.getRol() ?? '',
      idCentro: this.getIdCentro() ?? '',
    };
  }
}
