import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { AuthService } from '../../services/auth.service';
import { CitaService } from '../../services/cita.service';
import { CentroService } from '../../services/centro.service';
import { Cita, EstadosCita } from '../../models/cita.model';
import { CentroSalud } from '../../models/centro.model';

@Component({
  selector: 'app-citas',
  standalone: true,
  imports: [FormsModule, RouterLink, MatInputModule, MatButtonModule, MatCardModule, MatSelectModule],
  templateUrl: './citas.html',
  styleUrl: './citas.css',
})
export class CitasComponent implements OnInit {
  citas: Cita[] = [];
  centros: CentroSalud[] = [];
  servicios: string[] = [];

  municipio: string = '';
  idCentro: string = '';
  servicio: string = '';
  fecha: string = '';
  hoy: string = new Date().toLocaleDateString('en-CA'); // yyyy-MM-dd

  cargando: boolean = false;
  mensajeError: string = '';
  mensajeExito: string = '';
  fechasCercanas: string[] = [];

  readonly estados = EstadosCita;

  constructor(
    private authService: AuthService,
    private citaService: CitaService,
    private centroService: CentroService,
    private router: Router,
  ) {}

  ngOnInit() {
    this.cargarCentros();
    this.cargarCitas();
  }

  get municipios(): string[] {
    return [...new Set(this.centros.map((c) => c.municipio))];
  }

  get centrosFiltrados(): CentroSalud[] {
    return this.centros.filter(
      (c) => c.estaActivo && (this.municipio === '' || c.municipio === this.municipio),
    );
  }

  cargarCentros() {
    this.centroService.obtenerCentros().subscribe({
      next: (data) => {
        this.centros = data;
      },
      error: () => {
        this.mensajeError = 'No se pudieron cargar los centros de salud';
      },
    });
  }

  cargarCitas() {
    this.citaService.obtenerMisCitas().subscribe({
      next: (data) => {
        this.citas = data;
      },
      error: () => {
        this.mensajeError = 'No se pudieron cargar las citas';
      },
    });
  }

  onMunicipioChange() {
    this.idCentro = '';
    this.servicio = '';
    this.servicios = [];
  }

  // al elegir un centro se cargan los servicios que tiene horario
  onCentroChange() {
    this.servicio = '';
    this.servicios = [];
    if (!this.idCentro) return;

    this.centroService.obtenerHorariosPorCentro(this.idCentro).subscribe({
      next: (horarios) => {
        this.servicios = [
          ...new Set(horarios.filter((h) => h.estaActivo).map((h) => h.servicioSaludId)),
        ];
      },
      error: () => {
        this.mensajeError = 'No se pudieron cargar los servicios del centro';
      },
    });
  }

  nombreCentro(id: string): string {
    return this.centros.find((c) => c.id === id)?.nombre ?? id;
  }

  onSolicitar(): void {
    this.mensajeError = '';
    this.mensajeExito = '';
    this.fechasCercanas = [];

    if (!this.idCentro || !this.servicio || !this.fecha) {
      this.mensajeError = 'Seleccione centro, servicio y fecha';
      return;
    }

    this.cargando = true;

    this.citaService
      .solicitar({
        idCentro: this.idCentro,
        servicio: this.servicio,
        fecha: this.fecha,
      })
      .subscribe({
        next: (nueva) => {
          this.citas = [...this.citas, nueva];
          this.mensajeExito = `Cita programada para el ${nueva.fechaCita}`;
          this.fecha = '';
          this.cargando = false;
        },
        error: (error) => {
          this.mensajeError = error.error?.message ?? 'No se pudo solicitar la cita';
          // si el cupo se agoto, el backend manda las fechas cercanas con cupo
          if (this.mensajeError.includes('Fechas cercanas')) {
            this.fechasCercanas = this.mensajeError.match(/\d{4}-\d{2}-\d{2}/g) ?? [];
          }
          this.cargando = false;
        },
      });
  }

  elegirFecha(fecha: string): void {
    this.fecha = fecha;
    this.mensajeError = '';
    this.fechasCercanas = [];
  }

  onCancelar(cita: Cita): void {
    this.mensajeError = '';
    this.mensajeExito = '';

    this.citaService.cancelar(cita.id, { justificacion: '' }).subscribe({
      next: (actualizada) => {
        this.citas = this.citas.map((c) => (c.id === actualizada.id ? actualizada : c));
        this.mensajeExito = 'Cita cancelada, el cupo fue liberado';
      },
      error: (error) => {
        this.mensajeError = error.error?.message ?? 'No se pudo cancelar la cita';
      },
    });
  }

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
