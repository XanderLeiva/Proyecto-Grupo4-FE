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
import { NavbarComponent } from '../../components/navbar/navbar';

@Component({
  selector: 'app-gestion-salud',
  standalone: true,
  imports: [
    NavbarComponent,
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
  editandoServicioId: string | null = null;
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
    estaActivo: true,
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

  private mostrarError(err: any, fallback: string): void {
    this.mensajeError = this.extraerError(err, fallback);
    this.cdr.detectChanges();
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
      error: (err) => this.mostrarError(err, 'No se pudieron cargar los centros de salud.'),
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

    if (Object.values(payloadBase).some((valor) => !valor)) {
      this.mensajeError = 'Complete todos los campos del centro.';
      return;
    }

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
          error: (err) => this.mostrarError(err, 'Error al actualizar el centro.'),
        });
    } else {
      this.centroService.crearCentro(payloadBase).subscribe({
        next: (res) => {
          this.mensajeExito = res?.mensaje || `Centro creado (ID: ${res.id}).`;
          this.resetFormCentro();
          this.cargarCentros(res.id);
        },
        error: (err) => this.mostrarError(err, 'Error al crear el centro.'),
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
      error: (err) => this.mostrarError(err, 'No se pudo cambiar el estado del centro.'),
    });
  }

  eliminarCentro(centro: CentroSalud): void {
    if (!this.esAdmin || !confirm(`¿Eliminar el centro "${centro.nombre}"?`)) return;
    this.limpiarMensajes();
    this.centroService.eliminarCentro(centro.id).subscribe({
      next: (res) => {
        this.mensajeExito = res?.mensaje || 'Centro eliminado.';
        if (this.editandoCentroId === centro.id) {
          this.cancelarEdicionCentro();
        }
        this.cargarCentros();
      },
      error: (err) =>
        this.mostrarError(
          err,
          'No se pudo eliminar el centro (verifica si tiene servicios asociados).',
        ),
    });
  }

  onCambiarCentro(): void {
    this.limpiarMensajes();
    this.cancelarEdicionServicio();
    this.nuevoHorario.servicioSaludId = '';
    this.cargarDatosDelCentro();
  }

  cargarDatosDelCentro(): void {
    const id = this.centroSeleccionadoId;
    if (!id) return;

    this.servicios = [];
    this.horarios = [];
    this.personalAsignado = [];

    this.centroService.obtenerServiciosPorCentro(id).subscribe({
      next: (srv) => {
        if (id !== this.centroSeleccionadoId) return;
        this.servicios = srv;
        if (!srv.some((s) => s.id === this.nuevoHorario.servicioSaludId)) {
          this.nuevoHorario.servicioSaludId = srv[0]?.id ?? '';
        }
        this.cdr.detectChanges();
      },
      error: (err) => this.mostrarError(err, 'No se pudieron cargar los servicios.'),
    });

    this.centroService.obtenerHorariosPorCentro(id).subscribe({
      next: (hr) => {
        if (id !== this.centroSeleccionadoId) return;
        this.horarios = hr;
        this.cdr.detectChanges();
      },
      error: (err) => this.mostrarError(err, 'No se pudieron cargar los horarios.'),
    });

    this.centroService.obtenerPersonalPorCentro(id).subscribe({
      next: (per) => {
        if (id !== this.centroSeleccionadoId) return;
        this.personalAsignado = per;
        this.cdr.detectChanges();
      },
      error: (err) => this.mostrarError(err, 'No se pudo cargar el personal.'),
    });
  }

  guardarServicio(): void {
    if (!this.esAdmin) return;
    this.limpiarMensajes();

    const datos = {
      centroSaludId: this.centroSeleccionadoId,
      nombre: this.nuevoServicio.nombre.trim(),
      descripcion: this.nuevoServicio.descripcion.trim(),
      estaActivo: this.nuevoServicio.estaActivo,
    };

    if (!datos.nombre || !datos.descripcion) {
      this.mensajeError = 'Complete el nombre y la descripción del servicio.';
      return;
    }

    if (this.editandoServicioId) {
      const id = this.editandoServicioId;
      this.centroService.actualizarServicio(id, { id, ...datos }).subscribe({
        next: (res) => {
          this.mensajeExito = res?.mensaje || 'Servicio actualizado.';
          this.cancelarEdicionServicio();
          this.cargarDatosDelCentro();
        },
        error: (err) => this.mostrarError(err, 'Error al actualizar el servicio.'),
      });
    } else {
      this.centroService.crearServicio(datos).subscribe({
        next: (res) => {
          this.mensajeExito = res?.mensaje || `Servicio creado (ID: ${res.id}).`;
          this.cancelarEdicionServicio();
          this.cargarDatosDelCentro();
        },
        error: (err) => this.mostrarError(err, 'Error al crear servicio.'),
      });
    }
  }

  prepararEdicionServicio(servicio: ServicioSalud): void {
    if (!this.esAdmin) return;
    this.limpiarMensajes();
    this.editandoServicioId = servicio.id;
    this.nuevoServicio = {
      nombre: servicio.nombre,
      descripcion: servicio.descripcion,
      estaActivo: servicio.estaActivo,
    };
  }

  cancelarEdicionServicio(): void {
    this.editandoServicioId = null;
    this.nuevoServicio = { nombre: '', descripcion: '', estaActivo: true };
  }

  eliminarServicio(id: string): void {
    if (!this.esAdmin || !confirm('¿Eliminar este servicio?')) return;
    this.limpiarMensajes();
    this.centroService.eliminarServicio(id).subscribe({
      next: () => {
        this.mensajeExito = 'Servicio eliminado.';
        if (this.editandoServicioId === id) {
          this.cancelarEdicionServicio();
        }
        this.cargarDatosDelCentro();
      },
      error: (err) => this.mostrarError(err, 'Error al eliminar servicio.'),
    });
  }

  asignarPersonal(): void {
    if (!this.esAdmin) return;
    this.limpiarMensajes();

    const personalSaludId = this.nuevaAsignacion.personalSaludId.trim();
    const rolEnCentro = this.nuevaAsignacion.rolEnCentro.trim();

    if (!personalSaludId || !rolEnCentro) {
      this.mensajeError = 'Complete el ID del personal y su rol.';
      return;
    }

    this.centroService
      .asignarPersonal({
        centroSaludId: this.centroSeleccionadoId,
        personalSaludId,
        rolEnCentro,
        estaActivo: true,
      })
      .subscribe({
        next: () => {
          this.mensajeExito = 'Personal asignado al centro.';
          this.nuevaAsignacion = { personalSaludId: '', rolEnCentro: '' };
          this.cargarDatosDelCentro();
        },
        error: (err) => this.mostrarError(err, 'Error al asignar personal.'),
      });
  }

  removerPersonal(asignacionId: string): void {
    if (!this.esAdmin || !confirm('¿Desvincular a esta persona del centro?')) return;
    this.limpiarMensajes();
    this.centroService.removerPersonal(asignacionId).subscribe({
      next: () => {
        this.mensajeExito = 'Personal desvinculado.';
        this.cargarDatosDelCentro();
      },
      error: (err) => this.mostrarError(err, 'Error al desvincular personal.'),
    });
  }

  crearHorario(): void {
    if (!this.esAdmin) return;
    this.limpiarMensajes();

    const horaInicio = this.nuevoHorario.horaInicio.trim();
    const horaFin = this.nuevoHorario.horaFin.trim();
    const capacidadDiaria = Number(this.nuevoHorario.capacidadDiaria);
    const formatoHora = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (!formatoHora.test(horaInicio) || !formatoHora.test(horaFin)) {
      this.mensajeError = 'Las horas deben tener el formato HH:mm.';
      return;
    }

    if (horaFin <= horaInicio) {
      this.mensajeError = 'La hora de fin debe ser posterior a la de inicio.';
      return;
    }

    if (!Number.isInteger(capacidadDiaria) || capacidadDiaria < 1 || capacidadDiaria > 500) {
      this.mensajeError = 'La capacidad diaria debe ser un número entre 1 y 500.';
      return;
    }

    this.centroService
      .crearHorario({
        centroSaludId: this.centroSeleccionadoId,
        servicioSaludId: this.nuevoHorario.servicioSaludId,
        diaSemana: this.nuevoHorario.diaSemana,
        horaInicio,
        horaFin,
        capacidadDiaria,
        estaActivo: true,
      })
      .subscribe({
        next: () => {
          this.mensajeExito = 'Horario creado.';
          this.cargarDatosDelCentro();
        },
        error: (err) => this.mostrarError(err, 'Error al crear horario.'),
      });
  }

  eliminarHorario(id: string): void {
    if (!this.esAdmin || !confirm('¿Eliminar este horario?')) return;
    this.limpiarMensajes();
    this.centroService.eliminarHorario(id).subscribe({
      next: () => {
        this.mensajeExito = 'Horario eliminado.';
        this.cargarDatosDelCentro();
      },
      error: (err) => this.mostrarError(err, 'Error al eliminar horario.'),
    });
  }
}
