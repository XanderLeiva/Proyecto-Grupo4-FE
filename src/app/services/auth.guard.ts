import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isLoggedIn()) {
    return true;
  }

  router.navigate(['/login']);
  return false;
};

// deja pasar solo a los roles indicados, ej: rolGuard(['paciente'])
export const rolGuard =
  (rolesPermitidos: string[]): CanActivateFn =>
    () => {
      const authService = inject(AuthService);
      const router = inject(Router);

      const rol = authService.getRol();
      if (rol && rolesPermitidos.includes(rol)) {
        return true;
      }

      router.navigate(['/login']);
      return false;
    };
