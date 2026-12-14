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
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-gestion-salud',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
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

  esAdmin = false;
  centroSeleccionadoId = '';
  editandoCentroId: string | null = null;
  mensajeExito = '';
  mensajeError = '';

  formCentro = {
    nombre: '',
    direccion: '',
    municipio: '',
    departamento: '',
    telefono: '',
    estaActivo: true,
  };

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
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
  ) {
    this.esAdmin = (this.authService.getRol() ?? '').trim().toLowerCase() === 'administrador';
  }

  ngOnInit(): void {
    this.cargarCentros();
  }

  private limpiarMensajes(): void {
    this.mensajeExito = '';
    this.mensajeError = '';
  }

  private extraerError(err: any, fallback: string): string {
    return err?.error?.mensaje || err?.error?.message || fallback;
  }

  nombreServicioPorId(id: string): string {
    return this.servicios.find((s) => s.id === id)?.nombre ?? id;
  }

  cargarCentros(preferirId?: string): void {
    this.centroService.obtenerCentros().subscribe({
      next: (data) => {
        this.centros = data;
        if (preferirId && this.centros.some((c) => c.id === preferirId)) {
          this.centroSeleccionadoId = preferirId;
        } else if (!this.centros.some((c) => c.id === this.centroSeleccionadoId)) {
          this.centroSeleccionadoId = this.centros[0]?.id ?? '';
        }

        if (this.centroSeleccionadoId) {
          this.cargarDatosDelCentro();
        } else {
          this.servicios = [];
          this.horarios = [];
          this.personalAsignado = [];
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.mensajeError = this.extraerError(err, 'No se pudieron cargar los centros de salud.');
        this.cdr.detectChanges();
      },
    });
  }

  guardarCentro(): void {
    if (!this.esAdmin) return;
    this.limpiarMensajes();

    const payloadBase = {
      nombre: this.formCentro.nombre.trim(),
      direccion: this.formCentro.direccion.trim(),
      municipio: this.formCentro.municipio.trim(),
      departamento: this.formCentro.departamento.trim(),
      telefono: this.formCentro.telefono.trim(),
    };

    if (this.editandoCentroId) {
      const idEditado = this.editandoCentroId;
      this.centroService
        .actualizarCentro(idEditado, {
          ...payloadBase,
          estaActivo: this.formCentro.estaActivo,
        })
        .subscribe({
          next: (res) => {
            this.mensajeExito = res?.mensaje || 'Centro de salud actualizado.';
            this.cancelarEdicionCentro();
            this.cargarCentros(idEditado);
          },
          error: (err) => {
            this.mensajeError = this.extraerError(err, 'Error al actualizar el centro.');
            this.cdr.detectChanges();
          },
        });
    } else {
      this.centroService.crearCentro(payloadBase).subscribe({
        next: (res) => {
          this.mensajeExito = res?.mensaje || `Centro creado (ID: ${res.id}).`;
          this.resetFormCentro();
          this.cargarCentros(res.id);
        },
        error: (err) => {
          this.mensajeError = this.extraerError(err, 'Error al crear el centro.');
          this.cdr.detectChanges();
        },
      });
    }
  }

  prepararEdicionCentro(centro: CentroSalud): void {
    if (!this.esAdmin) return;
    this.limpiarMensajes();
    this.editandoCentroId = centro.id;
    this.formCentro = {
      nombre: centro.nombre,
      direccion: centro.direccion,
      municipio: centro.municipio,
      departamento: centro.departamento,
      telefono: centro.telefono,
      estaActivo: centro.estaActivo,
    };
  }

  cancelarEdicionCentro(): void {
    this.editandoCentroId = null;
    this.resetFormCentro();
  }

  private resetFormCentro(): void {
    this.formCentro = {
      nombre: '',
      direccion: '',
      municipio: '',
      departamento: '',
      telefono: '',
      estaActivo: true,
    };
  }

  alternarEstadoCentro(centro: CentroSalud): void {
    if (!this.esAdmin) return;
    this.limpiarMensajes();
    const accion$ = centro.estaActivo
      ? this.centroService.desactivarCentro(centro.id)
      : this.centroService.reactivarCentro(centro.id);

    accion$.subscribe({
      next: (res) => {
        this.mensajeExito =
          res?.mensaje || (centro.estaActivo ? 'Centro desactivado.' : 'Centro reactivado.');
        this.cargarCentros(this.centroSeleccionadoId);
      },
      error: (err) => {
        this.mensajeError = this.extraerError(err, 'No se pudo cambiar el estado del centro.');
        this.cdr.detectChanges();
      },
    });
  }

  eliminarCentro(centro: CentroSalud): void {
    if (!this.esAdmin) return;
    this.limpiarMensajes();
    this.centroService.eliminarCentro(centro.id).subscribe({
      next: (res) => {
        this.mensajeExito = res?.mensaje || 'Centro eliminado.';
        if (this.editandoCentroId === centro.id) {
          this.cancelarEdicionCentro();
        }
        this.cargarCentros();
      },
      error: (err) => {
        this.mensajeError = this.extraerError(
          err,
          'No se pudo eliminar el centro (verifica si tiene servicios asociados).',
        );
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
    if (!this.esAdmin) return;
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
          this.mensajeError = this.extraerError(err, 'Error al crear servicio.');
          this.cdr.detectChanges();
        },
      });
  }

  eliminarServicio(id: string): void {
    if (!this.esAdmin) return;
    this.limpiarMensajes();
    this.centroService.eliminarServicio(id).subscribe({
      next: () => {
        this.mensajeExito = 'Servicio eliminado.';
        this.cargarDatosDelCentro();
      },
      error: (err) => {
        this.mensajeError = this.extraerError(err, 'Error al eliminar servicio.');
        this.cdr.detectChanges();
      },
    });
  }

  asignarPersonal(): void {
    if (!this.esAdmin) return;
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
          this.mensajeError = this.extraerError(err, 'Error al asignar personal.');
          this.cdr.detectChanges();
        },
      });
  }

  removerPersonal(asignacionId: string): void {
    if (!this.esAdmin) return;
    this.limpiarMensajes();
    this.centroService.removerPersonal(asignacionId).subscribe({
      next: () => {
        this.mensajeExito = 'Personal desvinculado.';
        this.cargarDatosDelCentro();
      },
      error: (err) => {
        this.mensajeError = this.extraerError(err, 'Error al desvincular personal.');
        this.cdr.detectChanges();
      },
    });
  }

  crearHorario(): void {
    if (!this.esAdmin) return;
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
          this.mensajeError = this.extraerError(err, 'Error al crear horario.');
          this.cdr.detectChanges();
        },
      });
  }

  eliminarHorario(id: string): void {
    if (!this.esAdmin) return;
    this.limpiarMensajes();
    this.centroService.eliminarHorario(id).subscribe({
      next: () => {
        this.mensajeExito = 'Horario eliminado.';
        this.cargarDatosDelCentro();
      },
      error: (err) => {
        this.mensajeError = this.extraerError(err, 'Error al eliminar horario.');
        this.cdr.detectChanges();
      },
    });
  }
}
