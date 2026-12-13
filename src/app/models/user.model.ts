export type RolUsuario = 'administrador' | 'personal de salud' | 'paciente';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

export interface RegisterResponse {
  id: string;
  fullName: string;
  email: string;
}

export interface UserSession {
  id: string;
  fullName: string;
  email: string;
  role: RolUsuario | string;
  idCentro: string;
}
