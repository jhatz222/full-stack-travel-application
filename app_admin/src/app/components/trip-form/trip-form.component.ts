import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TripDataService } from '../../services/trip-data.service';
import { Trip } from '../../models/trip';

@Component({
  selector: 'app-trip-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './trip-form.component.html'
})
export class TripFormComponent implements OnInit {
  editing = false;
  loading = false;
  error = '';
  private readonly fb = inject(FormBuilder);
  form = this.fb.nonNullable.group({
    code: ['', [Validators.required, Validators.maxLength(20), Validators.pattern(/^[A-Za-z0-9-]+$/)]],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    length: [1, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
    start: ['', Validators.required],
    resort: ['', [Validators.required, Validators.maxLength(100)]],
    perPerson: [0, [Validators.required, Validators.min(0)]],
    description: ['', [Validators.required, Validators.maxLength(2000)]]
  });

  constructor(private route: ActivatedRoute,
              private router: Router, private trips: TripDataService) {}

  ngOnInit(): void {
    const code = this.route.snapshot.paramMap.get('code');
    if (!code) return;
    this.editing = true;
    this.loading = true;
    this.form.controls.code.disable();
    this.trips.getTrip(code).subscribe({
      next: trip => {
        this.form.patchValue(trip);
        this.loading = false;
      },
      error: () => { this.error = 'Unable to retrieve trip.'; this.loading = false; }
    });
  }

  save(): void {
    if (this.form.invalid || this.loading) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.error = '';
    const trip: Trip = this.form.getRawValue();
    const request = this.editing ? this.trips.updateTrip(trip) : this.trips.addTrip(trip);
    request.subscribe({
      next: () => this.router.navigate(['/']),
      error: response => {
        this.loading = false;
        this.error = response.error?.message || 'Unable to save trip.';
      }
    });
  }
}
