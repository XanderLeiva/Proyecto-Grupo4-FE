import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../services/auth.service';

interface EnlaceMenu {
  texto: string;
  ruta: string;
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, MatButtonModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class NavbarComponent {
  nombre: string = '';
  rol: string = '';
  enlaces: EnlaceMenu[] = [];

  constructor(
    private authService: AuthService,
    private router: Router,
  ) {
    const sesion = this.authService.getUserSession();
    this.nombre = sesion?.fullName ?? '';
    this.rol = (this.authService.getRol() ?? '').toLowerCase();
    this.enlaces = this.enlacesPorRol(this.rol);
  }

  // los enlaces coinciden con las rutas que ya permite rolGuard en app.routes.ts
  private enlacesPorRol(rol: string): EnlaceMenu[] {
    if (rol === 'administrador') {
      return [
        { texto: 'Gestión de salud', ruta: '/gestion-salud' },
        { texto: 'Usuarios', ruta: '/usuarios' },
      ];
    }
    if (rol === 'personal de salud') {
      return [
        { texto: 'Agenda', ruta: '/agenda' },
        { texto: 'Medicamentos', ruta: '/medicamentos' },
        { texto: 'Inventario', ruta: '/inventario' },
        { texto: 'Recetas', ruta: '/recetas' },
        { texto: 'Gestión de salud', ruta: '/gestion-salud' },
      ];
    }
    return [
      { texto: 'Mis citas', ruta: '/citas' },
      { texto: 'Mis recetas', ruta: '/mis-recetas' },
    ];
  }

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
