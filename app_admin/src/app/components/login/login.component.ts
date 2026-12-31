import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthenticationService } from '../../services/authentication.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  credentials = { email: '', password: '' };
  error = '';
  loading = false;

  constructor(private auth: AuthenticationService, private router: Router) {}

  onLoginSubmit(): void {
    if (this.loading) return;
    this.error = '';
    this.loading = true;
    this.auth.login(this.credentials).subscribe({
      next: () => { this.loading = false; this.router.navigate(['/']); },
      error: response => {
        this.loading = false;
        this.error = response.status === 401 ? 'Invalid email or password.' : 'Unable to log in.';
      }
    });
  }
}
