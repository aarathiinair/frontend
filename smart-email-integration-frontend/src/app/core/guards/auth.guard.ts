import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
 
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // 1. If already logged in, allow access
  if (authService.isLoggedIn()) {
    return true;
  }

  // 2. NEW: If there is an SSO 'code' in the URL, allow access 
  // so the LoginComponent or the target route can perform the exchange.
  if (route.queryParams['code']) {
    return true;
  }

  // 3. Otherwise, redirect to login
  return router.createUrlTree(['/login']);
};