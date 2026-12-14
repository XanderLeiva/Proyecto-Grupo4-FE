import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login';
import { RegisterComponent } from './pages/register/register';
import { authGuard, rolGuard } from './services/auth.guard';
import { CitasComponent } from './pages/citas/citas';
import { AgendaComponent } from './pages/agenda/agenda';
import { GestionSaludComponent } from './pages/gestionsalud/gestionsalud';
import { MedicamentosComponent } from './pages/medicamentos/medicamentos';
import { InventarioComponent } from './pages/inventario/inventario';
import { RecetasComponent } from './pages/recetas/recetas';
import { MisRecetasComponent } from './pages/mis-recetas/mis-recetas';
import { UsuariosComponent } from './pages/usuarios/usuarios';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'citas', component: CitasComponent, canActivate: [authGuard, rolGuard(['paciente'])] },
  {
    path: 'agenda',
    component: AgendaComponent,
    canActivate: [authGuard, rolGuard(['personal de salud'])],
  },
  {
    path: 'gestion-salud',
    component: GestionSaludComponent,
    canActivate: [authGuard, rolGuard(['administrador', 'personal de salud'])],
  },
  {
    path: 'citas',
    component: CitasComponent,
    canActivate: [authGuard, rolGuard(['paciente', 'administrador'])],
  },
  {
    path: 'agenda',
    component: AgendaComponent,
    canActivate: [authGuard, rolGuard(['personal de salud', 'administrador'])],
  },
  {
    path: 'medicamentos',
    component: MedicamentosComponent,
    canActivate: [authGuard, rolGuard(['personal de salud'])],
  },
  {
    path: 'inventario',
    component: InventarioComponent,
    canActivate: [authGuard, rolGuard(['personal de salud'])],
  },
  {
    path: 'recetas',
    component: RecetasComponent,
    canActivate: [authGuard, rolGuard(['personal de salud'])],
  },
  {
    path: 'mis-recetas',
    component: MisRecetasComponent,
    canActivate: [authGuard, rolGuard(['paciente'])],
  },
  {
    path: 'usuarios',
    component: UsuariosComponent,
    canActivate: [authGuard, rolGuard(['administrador'])],
  },
  { path: '**', redirectTo: '/login' },
];
