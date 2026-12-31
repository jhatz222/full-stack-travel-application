import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthenticationService } from './authentication.service';
import { Trip } from '../models/trip';

@Injectable({ providedIn: 'root' })
export class TripDataService {
  private readonly url = 'http://127.0.0.1:3000/api/trips';
  constructor(private http: HttpClient, private auth: AuthenticationService) {}

  private headers(): HttpHeaders {
    const token = this.auth.getToken();
    return token ? new HttpHeaders({ Authorization: 'Bearer ' + token }) : new HttpHeaders();
  }

  getTrips(): Observable<Trip[]> {
    return this.http.get<Trip[]>(this.url);
  }

  getTrip(code: string): Observable<Trip> {
    return this.http.get<Trip>(this.url + '/' + encodeURIComponent(code));
  }

  addTrip(trip: Trip): Observable<Trip> {
    return this.http.post<Trip>(this.url, trip, { headers: this.headers() });
  }

  updateTrip(trip: Trip): Observable<Trip> {
    return this.http.put<Trip>(this.url + '/' + encodeURIComponent(trip.code), trip,
      { headers: this.headers() });
  }

  deleteTrip(code: string): Observable<void> {
    return this.http.delete<void>(this.url + '/' + encodeURIComponent(code),
      { headers: this.headers() });
  }
}
