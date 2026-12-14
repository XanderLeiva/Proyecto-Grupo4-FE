
import { FormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ChangeDetectorRef, Component } from '@angular/core';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    FormsModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    RouterLink,
  ],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class RegisterComponent {
  fullName: string = '';
  email: string = '';
  password: string = '';

  errorMessage: string = '';
  successMessage: string = '';

  isLoading: boolean = false;

  constructor(private authService: AuthService, private router: Router, private cdr: ChangeDetectorRef) {}

  onRegister() {
    this.errorMessage = '';
    this.successMessage = '';
    this.isLoading = true;

    this.authService.register(this.fullName, this.email, this.password).subscribe({
      next: () => {
        this.successMessage = 'Cuenta creada. Inicie sesion';
        this.isLoading = false;
        this.cdr.detectChanges();
        setTimeout(() => this.router.navigate(['/login']), 1500);
      },
      error: (err) => {
        this.errorMessage =
          err?.error?.message ||
          (typeof err?.error === 'string' ? err.error : '') ||
          'Error al registrar. Intente de nuevo';
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }
}
