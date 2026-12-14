import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { CitaService } from '../../services/cita.service';
import { CentroService } from '../../services/centro.service';
import { Cita, EstadosCita } from '../../models/cita.model';
import { CentroSalud } from '../../models/centro.model';
import { ServicioSalud } from '../../models/serviciosalud.model';
import { NavbarComponent } from '../../components/navbar/navbar';

@Component({
  selector: 'app-citas',
  standalone: true,
  imports: [
    NavbarComponent,
    FormsModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatSelectModule,
  ],
  templateUrl: './citas.html',
  styleUrl: './citas.css',
})
export class CitasComponent implements OnInit {
  citas: Cita[] = [];
  centros: CentroSalud[] = [];
  servicios: ServicioSalud[] = [];
  nombresServicios: Record<string, string> = {};

  municipio: string = '';
  idCentro: string = '';
  servicio: string = '';
  fecha: string = '';
  hoy: string = new Date().toLocaleDateString('en-CA');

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
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.cargarCentros();
    this.cargarCitas();
  }

  get municipios(): string[] {
    return [...new Set(this.centros.filter((c) => c.estaActivo).map((c) => c.municipio))];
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
        this.cdr.detectChanges();
      },
      error: () => {
        this.mensajeError = 'No se pudieron cargar los centros de salud';
        this.cdr.detectChanges();
      },
    });
  }

  cargarCitas() {
    this.citaService.obtenerMisCitas().subscribe({
      next: (data) => {
        this.citas = data;
        this.cargarNombresServicios();
        this.cdr.detectChanges();
      },
      error: () => {
        this.mensajeError = 'No se pudieron cargar las citas';
        this.cdr.detectChanges();
      },
    });
  }

  private cargarNombresServicios(): void {
    for (const idCentro of new Set(this.citas.map((c) => c.idCentro))) {
      this.centroService.obtenerServiciosPorCentro(idCentro).subscribe({
        next: (lista) => {
          lista.forEach((s) => (this.nombresServicios[s.id] = s.nombre));
          this.cdr.detectChanges();
        },
        error: () => {
          this.mensajeError = 'No se pudieron cargar los nombres de los servicios';
          this.cdr.detectChanges();
        },
      });
    }
  }

  onMunicipioChange() {
    this.idCentro = '';
    this.servicio = '';
    this.servicios = [];
    this.fechasCercanas = [];
  }

  onCentroChange() {
    this.servicio = '';
    this.servicios = [];
    this.fechasCercanas = [];
    this.mensajeError = '';
    const idCentro = this.idCentro;
    if (!idCentro) return;

    forkJoin({
      catalogo: this.centroService.obtenerServiciosPorCentro(idCentro),
      horarios: this.centroService.obtenerHorariosPorCentro(idCentro),
    }).subscribe({
      next: ({ catalogo, horarios }) => {
        if (idCentro !== this.idCentro) return;
        catalogo.forEach((s) => (this.nombresServicios[s.id] = s.nombre));
        const conHorario = new Set(
          horarios.filter((h) => h.estaActivo).map((h) => h.servicioSaludId),
        );
        this.servicios = catalogo.filter((s) => s.estaActivo && conHorario.has(s.id));
        this.cdr.detectChanges();
      },
      error: () => {
        this.mensajeError = 'No se pudieron cargar los servicios y horarios del centro';
        this.cdr.detectChanges();
      },
    });
  }

  nombreCentro(id: string): string {
    return this.centros.find((c) => c.id === id)?.nombre ?? id;
  }

  nombreServicio(id: string): string {
    return this.nombresServicios[id] ?? id;
  }

  private formatearFecha(valor: string | Date): string {
    if (typeof valor === 'string') {
      return valor.substring(0, 10);
    }
    const y = valor.getFullYear();
    const m = String(valor.getMonth() + 1).padStart(2, '0');
    const d = String(valor.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  onSolicitar(): void {
    this.mensajeError = '';
    this.mensajeExito = '';
    this.fechasCercanas = [];

    if (!this.idCentro || !this.servicio || !this.fecha) {
      this.mensajeError = 'Seleccione centro, servicio y fecha';
      return;
    }

    if (this.fecha < this.hoy) {
      this.mensajeError = 'La fecha no puede ser anterior a hoy';
      return;
    }

    this.cargando = true;

    this.citaService
      .solicitar({
        idCentro: this.idCentro,
        servicio: this.nombreServicio(this.servicio),
        fecha: this.formatearFecha(this.fecha),
      })
      .subscribe({
        next: (nueva) => {
          this.citas = [...this.citas, nueva];
          this.cargarNombresServicios();
          this.mensajeExito = `Cita programada para el ${nueva.fechaCita}`;
          this.fecha = '';
          this.cargando = false;
          this.cdr.detectChanges();
        },
        error: (error) => {
          this.mensajeError =
            error.error?.mensaje ?? error.error?.message ?? 'No se pudo solicitar la cita';
          if (this.mensajeError.includes('Fechas cercanas')) {
            this.fechasCercanas = this.mensajeError.match(/\d{4}-\d{2}-\d{2}/g) ?? [];
          }
          this.cargando = false;
          this.cdr.detectChanges();
        },
      });
  }

  elegirFecha(fecha: string): void {
    this.fecha = fecha;
    this.mensajeError = '';
    this.fechasCercanas = [];
  }

  onCancelar(cita: Cita): void {
    const justificacion = prompt('Motivo de la cancelación:');
    if (justificacion === null) return;

    this.mensajeError = '';
    this.mensajeExito = '';

    this.citaService.cancelar(cita.id, { justificacion: justificacion.trim() }).subscribe({
      next: (actualizada) => {
        this.citas = this.citas.map((c) => (c.id === actualizada.id ? actualizada : c));
        this.mensajeExito = 'Cita cancelada, el cupo fue liberado';
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.mensajeError =
          error.error?.mensaje ?? error.error?.message ?? 'No se pudo cancelar la cita';
        this.cdr.detectChanges();
      },
    });
  }

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
