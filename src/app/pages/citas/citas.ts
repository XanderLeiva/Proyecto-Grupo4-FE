import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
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
    FormsModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatSelectModule,
    NavbarComponent,
  ],
  templateUrl: './citas.html',
  styleUrl: './citas.css',
})
export class CitasComponent implements OnInit {
  citas: Cita[] = [];
  centros: CentroSalud[] = [];
  serviciosCatalogo: ServicioSalud[] = [];
  servicios: ServicioSalud[] = [];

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
    private cdr: ChangeDetectorRef,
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
        this.cdr.detectChanges();
      },
      error: () => {
        this.mensajeError = 'No se pudieron cargar las citas';
        this.cdr.detectChanges();
      },
    });
  }

  onMunicipioChange() {
    this.idCentro = '';
    this.servicio = '';
    this.servicios = [];
    this.serviciosCatalogo = [];
  }

  // al elegir un centro se cargan los servicios con horario activo y se asocian a su nombre
  onCentroChange() {
    this.servicio = '';
    this.servicios = [];
    this.serviciosCatalogo = [];
    if (!this.idCentro) return;

    this.centroService.obtenerServiciosPorCentro(this.idCentro).subscribe({
      next: (catalogo) => {
        this.serviciosCatalogo = catalogo;
        this.centroService.obtenerHorariosPorCentro(this.idCentro).subscribe({
          next: (horarios) => {
            const idsConHorarioActivo = [
              ...new Set(horarios.filter((h) => h.estaActivo).map((h) => h.servicioSaludId)),
            ];

            this.servicios = idsConHorarioActivo.map((idSrv) => {
              const encontrado = this.serviciosCatalogo.find((s) => s.id === idSrv);
              return (
                encontrado ?? {
                  id: idSrv,
                  centroSaludId: this.idCentro,
                  nombre: idSrv,
                  descripcion: '',
                  estaActivo: true,
                }
              );
            });
            this.cdr.detectChanges();
          },
          error: () => {
            this.mensajeError = 'No se pudieron cargar los horarios del centro';
            this.cdr.detectChanges();
          },
        });
      },
      error: () => {
        this.mensajeError = 'No se pudieron cargar los servicios del centro';
        this.cdr.detectChanges();
      },
    });
  }

  nombreCentro(id: string): string {
    return this.centros.find((c) => c.id === id)?.nombre ?? id;
  }

  nombreServicio(idOrNombre: string): string {
    return this.serviciosCatalogo.find((s) => s.id === idOrNombre)?.nombre ?? idOrNombre;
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
          this.mensajeExito = `Cita programada para el ${nueva.fechaCita}`;
          this.fecha = '';
          this.cargando = false;
          this.cdr.detectChanges();
        },
        error: (error) => {
          this.mensajeError =
            error.error?.mensaje ?? error.error?.message ?? 'No se pudo solicitar la cita';
          // si el cupo se agoto, el backend manda las fechas cercanas con cupo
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
    this.mensajeError = '';
    this.mensajeExito = '';

    this.citaService.cancelar(cita.id, { justificacion: '' }).subscribe({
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
