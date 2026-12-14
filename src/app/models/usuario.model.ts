export interface Usuario {
  id: string;
  fullName: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

export interface NuevoUsuario {
  fullName: string;
  email: string;
  password: string;
  role: string;
}

// mismos valores que RolesSistema del backend
export const RolesUsuario = ['administrador', 'personal de salud', 'paciente'];
