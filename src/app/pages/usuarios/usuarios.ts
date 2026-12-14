import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { NavbarComponent } from '../../components/navbar/navbar';
import { AuthService } from '../../services/auth.service';
import { UsuarioService } from '../../services/usuario.service';
import { mensajeDeError } from '../../services/errores';
import { RolesUsuario, Usuario } from '../../models/usuario.model';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [
    NavbarComponent,
    FormsModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatSelectModule,
  ],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.css',
})
export class UsuariosComponent implements OnInit {
  usuarios: Usuario[] = [];
  roles: string[] = RolesUsuario;
  busqueda: string = '';
  idPropio: string = '';

  nombre: string = '';
  correo: string = '';
  contrasena: string = '';
  rol: string = 'personal de salud';

  cargando: boolean = false;
  mensajeError: string = '';
  mensajeExito: string = '';

  constructor(
    private authService: AuthService,
    private usuarioService: UsuarioService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.idPropio = this.authService.getUserSession()?.id ?? '';
    this.cargarUsuarios();
  }

  get usuariosFiltrados(): Usuario[] {
    const texto = this.busqueda.trim().toLowerCase();
    if (!texto) return this.usuarios;
    return this.usuarios.filter(
      (u) => u.fullName.toLowerCase().includes(texto) || u.email.toLowerCase().includes(texto),
    );
  }

  cargarUsuarios() {
    this.usuarioService.obtenerUsuarios().subscribe({
      next: (data) => {
        this.usuarios = data;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.mensajeError = mensajeDeError(error, 'No se pudieron cargar los usuarios');
        this.cdr.detectChanges();
      },
    });
  }

  onCrear(): void {
    this.mensajeError = '';
    this.mensajeExito = '';

    if (!this.nombre.trim() || !this.correo.trim() || !this.contrasena || !this.rol) {
      this.mensajeError = 'Complete nombre, correo, contraseña y rol';
      return;
    }

    this.cargando = true;

    this.usuarioService
      .crearUsuario({
        fullName: this.nombre.trim(),
        email: this.correo.trim(),
        password: this.contrasena,
        role: this.rol,
      })
      .subscribe({
        next: () => {
          this.mensajeExito = `Usuario creado con rol ${this.rol}`;
          this.nombre = '';
          this.correo = '';
          this.contrasena = '';
          this.cargando = false;
          this.cargarUsuarios();
        },
        error: (error) => {
          if (error?.rolPendiente) {
            this.mensajeError =
              'El usuario se creó como paciente, pero no se pudo asignar el rol. Cámbielo desde la lista.';
            this.cargarUsuarios();
          } else {
            this.mensajeError = mensajeDeError(error, 'No se pudo crear el usuario');
          }
          this.cargando = false;
          this.cdr.detectChanges();
        },
      });
  }

  onCambiarRol(usuario: Usuario, nuevoRol: string): void {
    this.mensajeError = '';
    this.mensajeExito = '';

    this.usuarioService.cambiarRol(usuario.id, nuevoRol).subscribe({
      next: () => {
        usuario.role = nuevoRol;
        this.mensajeExito = `Rol de ${usuario.fullName} actualizado`;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.mensajeError = mensajeDeError(error, 'No se pudo cambiar el rol');
        this.cargarUsuarios(); // vuelve a mostrar el rol real
      },
    });
  }

  onCambiarEstado(usuario: Usuario): void {
    this.mensajeError = '';
    this.mensajeExito = '';
    const nuevoEstado = !usuario.isActive;

    this.usuarioService.cambiarEstado(usuario.id, nuevoEstado).subscribe({
      next: () => {
        usuario.isActive = nuevoEstado;
        this.mensajeExito = `${usuario.fullName} ahora está ${nuevoEstado ? 'activo' : 'inactivo'}`;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.mensajeError = mensajeDeError(error, 'No se pudo cambiar el estado');
        this.cdr.detectChanges();
      },
    });
  }
}
