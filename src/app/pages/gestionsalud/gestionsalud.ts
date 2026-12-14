import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { CentroSalud, HorarioSalud } from '../../models/centro.model';
import { ServicioSalud } from '../../models/serviciosalud.model';
import { AsignacionPersonalSalud } from '../../models/asignacionpersonal.model';
import { CentroService, DIAS_SEMANA_VALIDOS } from '../../services/centro.service';
import { NavbarComponent } from '../../components/navbar/navbar';

@Component({
  selector: 'app-gestionsalud',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    NavbarComponent,
  ],
  templateUrl: './gestionsalud.html',
  styleUrl: './gestionsalud.css',
})
export class GestionSaludComponent implements OnInit {
  centros: CentroSalud[] = [];
  servicios: ServicioSalud[] = [];
  horarios: HorarioSalud[] = [];
  personalAsignado: AsignacionPersonalSalud[] = [];
  diasSemana = [...DIAS_SEMANA_VALIDOS];

  centroSeleccionadoId = '';
  mensajeExito = '';
  mensajeError = '';

  nuevoServicio = {
    nombre: '',
    descripcion: '',
  };

  nuevaAsignacion = {
    personalSaludId: '',
    rolEnCentro: '',
  };

  nuevoHorario = {
    servicioSaludId: '',
    diaSemana: 'lunes',
    horaInicio: '08:00',
    horaFin: '16:00',
    capacidadDiaria: 20,
  };

  constructor(
    private centroService: CentroService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.cargarCentros();
  }

  private limpiarMensajes(): void {
    this.mensajeExito = '';
    this.mensajeError = '';
  }

  cargarCentros(): void {
    this.centroService.obtenerCentros().subscribe({
      next: (data) => {
        this.centros = data;
        if (this.centros.length > 0 && !this.centroSeleccionadoId) {
          this.centroSeleccionadoId = this.centros[0].id;
          this.cargarDatosDelCentro();
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.mensajeError = err?.error?.mensaje || 'No se pudieron cargar los centros de salud.';
        this.cdr.detectChanges();
      },
    });
  }

  onCambiarCentro(): void {
    this.limpiarMensajes();
    this.nuevoHorario.servicioSaludId = '';
    this.cargarDatosDelCentro();
  }

  cargarDatosDelCentro(): void {
    if (!this.centroSeleccionadoId) return;

    this.centroService.obtenerServiciosPorCentro(this.centroSeleccionadoId).subscribe({
      next: (srv) => {
        this.servicios = srv;
        if (this.servicios.length > 0 && !this.nuevoHorario.servicioSaludId) {
          this.nuevoHorario.servicioSaludId = this.servicios[0].id;
        }
        this.cdr.detectChanges();
      },
    });

    this.centroService.obtenerHorariosPorCentro(this.centroSeleccionadoId).subscribe({
      next: (hr) => {
        this.horarios = hr;
        this.cdr.detectChanges();
      },
    });

    this.centroService.obtenerPersonalPorCentro(this.centroSeleccionadoId).subscribe({
      next: (per) => {
        this.personalAsignado = per;
        this.cdr.detectChanges();
      },
    });
  }

  guardarServicio(): void {
    this.limpiarMensajes();
    this.centroService
      .crearServicio({
        centroSaludId: this.centroSeleccionadoId,
        nombre: this.nuevoServicio.nombre.trim(),
        descripcion: this.nuevoServicio.descripcion.trim(),
        estaActivo: true,
      })
      .subscribe({
        next: (res) => {
          this.mensajeExito = `Servicio creado (ID: ${res.id}).`;
          this.nuevoServicio = { nombre: '', descripcion: '' };
          this.cargarDatosDelCentro();
        },
        error: (err) => {
          this.mensajeError = err?.error?.mensaje || 'Error al crear servicio.';
          this.cdr.detectChanges();
        },
      });
  }

  eliminarServicio(id: string): void {
    this.limpiarMensajes();
    this.centroService.eliminarServicio(id).subscribe({
      next: () => {
        this.mensajeExito = 'Servicio eliminado.';
        this.cargarDatosDelCentro();
      },
      error: (err) => {
        this.mensajeError = err?.error?.mensaje || 'Error al eliminar servicio.';
        this.cdr.detectChanges();
      },
    });
  }

  asignarPersonal(): void {
    this.limpiarMensajes();
    this.centroService
      .asignarPersonal({
        centroSaludId: this.centroSeleccionadoId,
        personalSaludId: this.nuevaAsignacion.personalSaludId.trim(),
        rolEnCentro: this.nuevaAsignacion.rolEnCentro.trim(),
        estaActivo: true,
      })
      .subscribe({
        next: () => {
          this.mensajeExito = 'Personal asignado al centro.';
          this.nuevaAsignacion = { personalSaludId: '', rolEnCentro: '' };
          this.cargarDatosDelCentro();
        },
        error: (err) => {
          this.mensajeError = err?.error?.mensaje || 'Error al asignar personal.';
          this.cdr.detectChanges();
        },
      });
  }

  removerPersonal(asignacionId: string): void {
    this.limpiarMensajes();
    this.centroService.removerPersonal(asignacionId).subscribe({
      next: () => {
        this.mensajeExito = 'Personal desvinculado.';
        this.cargarDatosDelCentro();
      },
      error: (err) => {
        this.mensajeError = err?.error?.mensaje || 'Error al desvincular personal.';
        this.cdr.detectChanges();
      },
    });
  }

  crearHorario(): void {
    this.limpiarMensajes();
    this.centroService
      .crearHorario({
        centroSaludId: this.centroSeleccionadoId,
        servicioSaludId: this.nuevoHorario.servicioSaludId,
        diaSemana: this.nuevoHorario.diaSemana,
        horaInicio: this.nuevoHorario.horaInicio.trim(),
        horaFin: this.nuevoHorario.horaFin.trim(),
        capacidadDiaria: Number(this.nuevoHorario.capacidadDiaria),
        estaActivo: true,
      })
      .subscribe({
        next: () => {
          this.mensajeExito = 'Horario creado con día normalizado.';
          this.cargarDatosDelCentro();
        },
        error: (err) => {
          this.mensajeError = err?.error?.mensaje || 'Error al crear horario.';
          this.cdr.detectChanges();
        },
      });
  }

  eliminarHorario(id: string): void {
    this.limpiarMensajes();
    this.centroService.eliminarHorario(id).subscribe({
      next: () => {
        this.mensajeExito = 'Horario eliminado.';
        this.cargarDatosDelCentro();
      },
      error: (err) => {
        this.mensajeError = err?.error?.mensaje || 'Error al eliminar horario.';
        this.cdr.detectChanges();
      },
    });
  }
}
