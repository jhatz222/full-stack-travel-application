import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthenticationService } from '../services/authentication.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <header class="topbar">
      <nav>
        <a class="brand" routerLink="/">Travlr <span>Admin</span></a>
        <div class="actions">
          <a routerLink="/">Trips</a>
          <a *ngIf="!auth.isLoggedIn()" routerLink="/login">Log in</a>
          <button *ngIf="auth.isLoggedIn()" (click)="logout()">Log out</button>
        </div>
      </nav>
    </header>
  `
})
export class NavbarComponent {
  constructor(public auth: AuthenticationService, private router: Router) {}
  logout(): void {
    this.auth.logout();
    this.router.navigate(['/']);
  }
}
