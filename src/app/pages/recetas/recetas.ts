import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { AuthService } from '../../services/auth.service';
import { CitaService } from '../../services/cita.service';
import { InventarioService } from '../../services/inventario.service';
import { MedicamentoService } from '../../services/medicamento.service';
import { RecetaService } from '../../services/receta.service';
import { mensajeDeError } from '../../services/errores';
import { Cita, EstadosCita } from '../../models/cita.model';
import { Inventario } from '../../models/inventario.model';
import { Medicamento } from '../../models/medicamento.model';
import { EstadosReceta, Receta } from '../../models/receta.model';
import { Entrega } from '../../models/entrega.model';
import { NavbarComponent } from '../../components/navbar/navbar';

@Component({
  selector: 'app-recetas',
  standalone: true,
  imports: [
    FormsModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatSelectModule,
    NavbarComponent,
  ],
  templateUrl: './recetas.html',
  styleUrl: './recetas.css',
})
export class RecetasComponent implements OnInit {
  recetas: Receta[] = [];
  medicamentos: Medicamento[] = [];
  citas: Cita[] = [];

  hoy: string = new Date().toLocaleDateString('en-CA'); // yyyy-MM-dd
  fecha: string = this.hoy;
  idCita: string = '';
  idMedicamento: string = '';
  cantidad: number | null = null;

  // receta que se esta entregando
  recetaActiva: Receta | null = null;
  lotes: Inventario[] = [];
  idInventario: string = '';
  cantidadEntrega: number | null = null;

  // receta de la que se esta viendo el historial
  idHistorial: string = '';
  entregas: Entrega[] = [];

  cargando: boolean = false;
  mensajeError: string = '';
  mensajeExito: string = '';

  readonly estados = EstadosReceta;

  constructor(
    private authService: AuthService,
    private citaService: CitaService,
    private inventarioService: InventarioService,
    private medicamentoService: MedicamentoService,
    private recetaService: RecetaService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.medicamentoService.obtenerTodos().subscribe({
      next: (data) => {
        this.medicamentos = data;
        this.cdr.markForCheck();
      },
      error: (error) => this.fallo(error, 'No se pudieron cargar los medicamentos'),
    });
    this.cargarCitas();
    this.cargarRecetas();
  }

  // la receta se crea a partir de una cita: de ahi salen el paciente y la cita
  cargarCitas() {
    this.idCita = '';
    this.citas = [];
    if (!this.fecha) return;

    this.citaService.obtenerAgenda(this.fecha).subscribe({
      next: (data) => {
        this.citas = data.filter(
          (c) => c.estadoCita !== EstadosCita.Cancelada && c.estadoCita !== EstadosCita.NoAsistio,
        );
        this.cdr.markForCheck();
      },
      error: (error) => this.fallo(error, 'No se pudieron cargar las citas'),
    });
  }

  cargarRecetas() {
    this.recetaService.obtenerTodas().subscribe({
      next: (data) => {
        this.recetas = data;
        this.cdr.markForCheck();
      },
      error: (error) => this.fallo(error, 'No se pudieron cargar las recetas'),
    });
  }

  nombreMedicamento(id: string): string {
    return this.medicamentos.find((m) => m.id === id)?.nombre ?? id;
  }

  onCrear(): void {
    this.mensajeError = '';
    this.mensajeExito = '';

    const cita = this.citas.find((c) => c.id === this.idCita);

    if (!cita || !this.idMedicamento || !this.cantidad || this.cantidad <= 0) {
      this.mensajeError = 'Seleccione la cita, el medicamento y una cantidad mayor a 0';
      return;
    }

    this.cargando = true;

    this.recetaService
      .crear({
        idCita: cita.id,
        idPaciente: cita.idPaciente,
        idMedicamento: this.idMedicamento,
        cantidad: this.cantidad,
      })
      .subscribe({
        next: () => {
          this.idCita = '';
          this.idMedicamento = '';
          this.cantidad = null;
          this.exito('Receta creada');
        },
        error: (error) => this.fallo(error, 'No se pudo crear la receta'),
      });
  }

  abrirEntrega(receta: Receta): void {
    this.recetaActiva = receta;
    this.idHistorial = '';
    this.lotes = [];
    this.idInventario = '';
    this.cantidadEntrega = receta.cantidad - receta.entregado;
    this.mensajeError = '';
    this.mensajeExito = '';

    this.inventarioService.obtenerTodos().subscribe({
      next: (data) => {
        // solo lotes del mismo medicamento, con stock y sin vencer
        this.lotes = data.filter(
          (i) =>
            i.idMedicamento === receta.idMedicamento &&
            i.stock > 0 &&
            i.fechaVencimiento.slice(0, 10) >= this.hoy,
        );
        this.cdr.markForCheck();
      },
      error: (error) => this.fallo(error, 'No se pudo cargar el inventario'),
    });
  }

  onEntregar(): void {
    if (!this.recetaActiva) return;

    if (!this.idInventario || !this.cantidadEntrega || this.cantidadEntrega <= 0) {
      this.mensajeError = 'Seleccione el lote y una cantidad mayor a 0';
      return;
    }

    this.recetaService
      .registrarEntrega(this.recetaActiva.id, {
        idInventario: this.idInventario,
        cantidad: this.cantidadEntrega,
      })
      .subscribe({
        next: () => {
          this.recetaActiva = null;
          this.exito('Entrega registrada');
        },
        error: (error) => this.fallo(error, 'No se pudo registrar la entrega'),
      });
  }

  verEntregas(receta: Receta): void {
    this.recetaActiva = null;
    this.idHistorial = '';
    this.mensajeError = '';

    this.recetaService.obtenerEntregas(receta.id).subscribe({
      next: (data) => {
        this.entregas = data;
        this.idHistorial = receta.id;
        this.cdr.markForCheck();
      },
      error: (error) => this.fallo(error, 'No se pudieron cargar las entregas'),
    });
  }

  private exito(mensaje: string): void {
    this.mensajeExito = mensaje;
    this.mensajeError = '';
    this.cargando = false;
    this.idHistorial = '';
    this.cargarRecetas();
    this.cdr.markForCheck();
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
