import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { AuthResponse } from '../models/authresponse';

@Injectable({ providedIn: 'root' })
export class AuthenticationService {
  private readonly apiUrl = 'http://127.0.0.1:3000/api';
  private readonly key = 'travlr-token';

  constructor(private http: HttpClient) {}

  getToken(): string | null {
    return sessionStorage.getItem(this.key);
  }

  login(credentials: { email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(this.apiUrl + '/login', credentials).pipe(
      tap(response => sessionStorage.setItem(this.key, response.token))
    );
  }

  logout(): void {
    sessionStorage.removeItem(this.key);
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;
    try {
      const encoded = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(atob(encoded));
      return typeof payload.exp === 'number' && payload.exp > Date.now() / 1000;
    } catch {
      this.logout();
      return false;
    }
  }
}
