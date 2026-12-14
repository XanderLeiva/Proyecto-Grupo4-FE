import { AuthService } from '../../services/auth.service';
import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, MatInputModule, MatButtonModule, MatCardModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class LoginComponent {
  email: string = '';
  password: string = '';

  errorMessage: string = '';
  isLoading: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  onLogin() {
    this.errorMessage = '';
    this.isLoading = true;

    this.authService.login(this.email, this.password).subscribe({
      next: (response: any) => {
        const token = response?.token ?? response?.Token;
        if (!token) {
          this.errorMessage = 'El servidor no devolvió un token válido.';
          this.isLoading = false;
          this.cdr?.detectChanges();
          return;
        }

        this.authService.saveToken(token);
        this.isLoading = false;

        const rol = (this.authService.getRol() ?? '').toLowerCase();
        if (rol === 'administrador') {
          this.router.navigate(['/gestion-salud']);
        } else if (rol === 'personal de salud') {
          this.router.navigate(['/agenda']);
        } else {
          this.router.navigate(['/citas']);
        }
      },
      error: (err) => {
        this.errorMessage =
          err?.error?.message || err?.error?.mensaje || 'Credenciales inválidas. Intente de nuevo.';
        this.isLoading = false;
        this.cdr?.detectChanges();
      next: (response) => {
        this.authService.saveToken(response.token);
        this.isLoading = false;
        this.cdr.detectChanges();

        const rol = this.authService.getRol();
        this.router.navigate([
          rol === 'personal de salud' || rol === 'administrador' ? '/agenda' : '/citas',
        ]);
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Credenciales Invalidas. Intente de nuevo';
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }
}
