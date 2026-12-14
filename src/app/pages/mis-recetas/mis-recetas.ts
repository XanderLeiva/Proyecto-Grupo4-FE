import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router}  from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { AuthService } from '../../services/auth.service';
import { CentroService } from '../../services/centro.service';
import { MedicamentoService } from '../../services/medicamento.service';
import { RecetaService } from '../../services/receta.service';
import { mensajeDeError } from '../../services/errores';
import { CentroSalud } from '../../models/centro.model';
import { Medicamento } from '../../models/medicamento.model';
import { Receta } from '../../models/receta.model';
import { NavbarComponent } from '../../components/navbar/navbar';

@Component({
  selector: 'app-mis-recetas',
  standalone: true,
  imports: [ MatButtonModule, MatCardModule, NavbarComponent],
  templateUrl: './mis-recetas.html',
  styleUrl: './mis-recetas.css',
})
export class MisRecetasComponent implements OnInit {
  recetas: Receta[] = [];
  medicamentos: Medicamento[] = [];
  centros: CentroSalud[] = [];
  mensajeError: string = '';

  constructor(
    private authService: AuthService,
    private centroService: CentroService,
    private medicamentoService: MedicamentoService,
    private recetaService: RecetaService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.recetaService.obtenerMisRecetas().subscribe({
      next: (data) => {
        this.recetas = data;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.mensajeError = mensajeDeError(error, 'No se pudieron cargar las recetas');
        this.cdr.markForCheck();
      },
    });

    this.centroService.obtenerCentros().subscribe({
      next: (data) => {
        this.centros = data;
        this.cdr.markForCheck();
      },
      error: () => {},
    });

    // si el backend no deja al paciente ver medicamentos, se muestra un texto general
    this.medicamentoService.obtenerTodos().subscribe({
      next: (data) => {
        this.medicamentos = data;
        this.cdr.markForCheck();
      },
      error: () => {},
    });
  }

  nombreMedicamento(id: string): string {
    return this.medicamentos.find((m) => m.id === id)?.nombre ?? 'Medicamento recetado';
  }

  nombreCentro(id: string): string {
    return this.centros.find((c) => c.id === id)?.nombre ?? id;
  }

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
