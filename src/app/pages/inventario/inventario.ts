import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { AuthService } from '../../services/auth.service';
import { InventarioService } from '../../services/inventario.service';
import { MedicamentoService } from '../../services/medicamento.service';
import { mensajeDeError } from '../../services/errores';
import { Inventario } from '../../models/inventario.model';
import { Medicamento } from '../../models/medicamento.model';
import { NavbarComponent } from '../../components/navbar/navbar';

@Component({
  selector: 'app-inventario',
  standalone: true,
  imports: [
    FormsModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatSelectModule,
    MatCheckboxModule,
    NavbarComponent,
  ],
  templateUrl: './inventario.html',
  styleUrl: './inventario.css',
})
export class InventarioComponent implements OnInit {
  inventarios: Inventario[] = [];
  medicamentos: Medicamento[] = [];
  soloStockBajo: boolean = false;

  idMedicamento: string = '';
  lote: string = '';
  fechaVencimiento: string = '';
  cantidad: number | null = null;
  nivelMinimo: number | null = null;
  hoy: string = new Date().toLocaleDateString('en-CA'); // yyyy-MM-dd

  // lote al que se le esta corrigiendo el stock
  editando: Inventario | null = null;
  nuevoStock: number | null = null;

  cargando: boolean = false;
  mensajeError: string = '';
  mensajeExito: string = '';

  constructor(
    private authService: AuthService,
    private inventarioService: InventarioService,
    private medicamentoService: MedicamentoService,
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
    this.cargarInventario();
  }

  cargarInventario() {
    const consulta = this.soloStockBajo
      ? this.inventarioService.obtenerBajoStock()
      : this.inventarioService.obtenerTodos();

    consulta.subscribe({
      next: (data) => {
        this.inventarios = data;
        this.cdr.markForCheck();
      },
      error: (error) => this.fallo(error, 'No se pudo cargar el inventario'),
    });
  }

  nombreMedicamento(id: string): string {
    return this.medicamentos.find((m) => m.id === id)?.nombre ?? id;
  }

  onEntrada(): void {
    this.mensajeError = '';
    this.mensajeExito = '';

    if (!this.idMedicamento || !this.lote.trim() || !this.fechaVencimiento) {
      this.mensajeError = 'Seleccione el medicamento, el lote y la fecha de vencimiento';
      return;
    }
    if (!this.cantidad || this.cantidad <= 0) {
      this.mensajeError = 'La cantidad debe ser mayor a 0';
      return;
    }

    this.cargando = true;

    this.inventarioService
      .registrarEntrada({
        idMedicamento: this.idMedicamento,
        lote: this.lote.trim(),
        fechaVencimiento: this.fechaVencimiento,
        cantidad: this.cantidad,
        nivelMinimo: this.nivelMinimo ?? 0,
      })
      .subscribe({
        next: () => {
          this.lote = '';
          this.fechaVencimiento = '';
          this.cantidad = null;
          this.nivelMinimo = null;
          this.exito('Stock agregado');
        },
        error: (error) => this.fallo(error, 'No se pudo agregar el stock'),
      });
  }

  abrirAjuste(inventario: Inventario): void {
    this.editando = inventario;
    this.nuevoStock = inventario.stock;
    this.mensajeError = '';
    this.mensajeExito = '';
  }

  onActualizar(): void {
    if (!this.editando) return;

    if (this.nuevoStock === null || this.nuevoStock < 0) {
      this.mensajeError = 'El stock no puede ser negativo';
      return;
    }

    this.inventarioService
      .actualizarStock(this.editando.id, { nuevoStock: this.nuevoStock })
      .subscribe({
        next: () => {
          this.editando = null;
          this.exito('Stock actualizado');
        },
        error: (error) => this.fallo(error, 'No se pudo actualizar el stock'),
      });
  }

  private exito(mensaje: string): void {
    this.mensajeExito = mensaje;
    this.mensajeError = '';
    this.cargando = false;
    this.cargarInventario();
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
