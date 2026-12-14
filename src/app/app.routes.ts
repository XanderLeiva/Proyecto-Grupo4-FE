import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login';
import { RegisterComponent } from './pages/register/register';
import { authGuard, rolGuard } from './services/auth.guard';
import { CitasComponent } from './pages/citas/citas';
import { AgendaComponent } from './pages/agenda/agenda';
import { GestionSaludComponent } from './pages/gestionsalud/gestionsalud';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'citas', component: CitasComponent, canActivate: [authGuard, rolGuard(['paciente'])] },
  { path: 'agenda', component: AgendaComponent, canActivate: [authGuard, rolGuard(['personal de salud'])], },
  { path: 'gestion-salud', component: GestionSaludComponent, canActivate: [authGuard, rolGuard(['administrador', 'personal de salud'])],},
  { path: '**', redirectTo: '/login' },
];
