import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { AuthService } from '../../services/auth.service';
import { CitaService } from '../../services/cita.service';
import { Cita, EstadosCita } from '../../models/cita.model';
import { NavbarComponent} from '../../components/navbar/navbar';

@Component({
  selector: 'app-agenda',
  standalone: true,
  imports: [FormsModule, MatInputModule, MatButtonModule, MatCardModule, NavbarComponent],
  templateUrl: './agenda.html',
  styleUrl: './agenda.css',
})
export class AgendaComponent implements OnInit {
  citas: Cita[] = [];
  fecha: string = new Date().toLocaleDateString('en-CA'); // yyyy-MM-dd

  // cita sobre la que se esta cancelando o reprogramando
  citaActiva: Cita | null = null;
  accion: 'cancelar' | 'reprogramar' | null = null;
  justificacion: string = '';
  nuevaFecha: string = '';

  mensajeError: string = '';
  mensajeExito: string = '';

  readonly estados = EstadosCita;
  esPersonal: boolean = false;

  constructor(
    private authService: AuthService,
    private citaService: CitaService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.esPersonal = this.authService.getRol() === 'personal de salud';
    this.cargarAgenda();
  }

  cargarAgenda() {
    this.mensajeError = '';
    if (!this.fecha) return;

    this.citaService.obtenerAgenda(this.fecha).subscribe({
      next: (data) => {
        this.citas = data;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.citas = [];
        this.mensajeError = error.error?.message ?? 'No se pudo cargar la agenda';
      },
    });
  }

  onAtendida(cita: Cita): void {
    this.citaService.marcarAtendida(cita.id).subscribe({
      next: () => this.exito('Cita marcada como atendida'),
      error: (error) => this.fallo(error, 'No se pudo marcar la cita como atendida'),
    });
  }

  onInasistencia(cita: Cita): void {
    this.citaService.marcarInasistencia(cita.id).subscribe({
      next: () => this.exito('Inasistencia registrada'),
      error: (error) => this.fallo(error, 'No se pudo registrar la inasistencia'),
    });
  }

  abrirAccion(cita: Cita, accion: 'cancelar' | 'reprogramar'): void {
    this.citaActiva = cita;
    this.accion = accion;
    this.justificacion = '';
    this.nuevaFecha = '';
    this.mensajeError = '';
  }

  cerrarAccion(): void {
    this.citaActiva = null;
    this.accion = null;
  }

  onConfirmarAccion(): void {
    if (!this.citaActiva || !this.accion) return;

    if (!this.justificacion.trim()) {
      this.mensajeError = 'La justificacion es obligatoria';
      return;
    }

    if (this.accion === 'cancelar') {
      this.citaService
        .cancelar(this.citaActiva.id, {
          justificacion: this.justificacion,
        })
        .subscribe({
          next: () => this.exito('Cita cancelada, el cupo fue liberado'),
          error: (error) => this.fallo(error, 'No se pudo cancelar la cita'),
        });
    } else {
      if (!this.nuevaFecha) {
        this.mensajeError = 'Seleccione la nueva fecha';
        return;
      }
      this.citaService
        .reprogramar(this.citaActiva.id, {
          nuevaFecha: this.nuevaFecha,
          justificacion: this.justificacion,
        })
        .subscribe({
          next: () => this.exito('Cita reprogramada'),
          error: (error) => this.fallo(error, 'No se pudo reprogramar la cita'),
        });
    }
  }

  private exito(mensaje: string): void {
    this.mensajeExito = mensaje;
    this.mensajeError = '';
    this.cerrarAccion();
    this.cargarAgenda();
  }

  private fallo(error: any, mensaje: string): void {
    this.mensajeExito = '';
    this.mensajeError = error.error?.message ?? mensaje;
  }

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
