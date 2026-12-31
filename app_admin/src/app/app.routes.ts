import { Routes, Router, CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { AuthenticationService } from './services/authentication.service';
import { LoginComponent } from './components/login/login.component';
import { TripFormComponent } from './components/trip-form/trip-form.component';
import { TripListingComponent } from './trip-listing/trip-listing.component';

const signedIn: CanActivateFn = () =>
  inject(AuthenticationService).isLoggedIn() || inject(Router).createUrlTree(['/login']);

export const routes: Routes = [
  { path: '', component: TripListingComponent },
  { path: 'login', component: LoginComponent },
  { path: 'add-trip', component: TripFormComponent, canActivate: [signedIn] },
  { path: 'edit-trip/:code', component: TripFormComponent, canActivate: [signedIn] },
  { path: '**', redirectTo: '' }
];
