import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthenticationService } from '../services/authentication.service';
import { TripDataService } from '../services/trip-data.service';
import { Trip } from '../models/trip';

@Component({
  selector: 'app-trip-listing',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './trip-listing.component.html'
})
export class TripListingComponent implements OnInit {
  trips: Trip[] = [];
  loading = false;
  error = '';

  constructor(public auth: AuthenticationService, private tripsService: TripDataService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.error = '';
    this.tripsService.getTrips().subscribe({
      next: trips => { this.trips = trips; this.loading = false; },
      error: () => { this.error = 'Unable to load trips. Ensure the local API is running.'; this.loading = false; }
    });
  }

  deleteTrip(trip: Trip): void {
    if (!confirm('Delete trip ' + trip.name + '?')) return;
    this.tripsService.deleteTrip(trip.code).subscribe({
      next: () => this.load(),
      error: response => { this.error = response.error?.message || 'Unable to delete trip.'; }
    });
  }
}
