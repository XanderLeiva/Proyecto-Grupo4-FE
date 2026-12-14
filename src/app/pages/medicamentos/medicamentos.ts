import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { AuthService } from '../../services/auth.service';
import { MedicamentoService } from '../../services/medicamento.service';
import { mensajeDeError } from '../../services/errores';
import { Medicamento } from '../../models/medicamento.model';
import { NavbarComponent } from '../../components/navbar/navbar';

@Component({
  selector: 'app-medicamentos',
  standalone: true,
  imports: [
    FormsModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    NavbarComponent,
  ],
  templateUrl: './medicamentos.html',
  styleUrl: './medicamentos.css',
})
export class MedicamentosComponent implements OnInit {
  medicamentos: Medicamento[] = [];

  nombre: string = '';
  dosis: number | null = null;
  descripcion: string = '';

  cargando: boolean = false;
  mensajeError: string = '';
  mensajeExito: string = '';

  constructor(
    private authService: AuthService,
    private medicamentoService: MedicamentoService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.cargarMedicamentos();
  }

  cargarMedicamentos() {
    this.medicamentoService.obtenerTodos().subscribe({
      next: (data) => {
        this.medicamentos = data;
        this.cdr.markForCheck();
      },
      error: (error) => this.fallo(error, 'No se pudieron cargar los medicamentos'),
    });
  }

  onRegistrar(): void {
    this.mensajeError = '';
    this.mensajeExito = '';

    if (!this.nombre.trim() || !this.dosis || this.dosis <= 0) {
      this.mensajeError = 'Ingrese el nombre y una dosis mayor a 0';
      return;
    }

    this.cargando = true;

    this.medicamentoService
      .registrar({ nombre: this.nombre, dosis: this.dosis, descripcion: this.descripcion })
      .subscribe({
        next: () => {
          this.mensajeExito = 'Medicamento registrado';
          this.nombre = '';
          this.dosis = null;
          this.descripcion = '';
          this.cargando = false;
          this.cargarMedicamentos();
          this.cdr.markForCheck();
        },
        error: (error) => this.fallo(error, 'No se pudo registrar el medicamento'),
      });
  }

  private fallo(error: any, mensaje: string): void {
    this.mensajeError = mensajeDeError(error, mensaje);
    this.cargando = false;
    this.cdr.markForCheck();
  }

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
