import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { isPlatformBrowser } from '@angular/common';

export const authGuard: CanActivateFn = (route, state) => {
  const _Router = inject(Router);
  const _auth = inject(AuthService);
  const _PLATFORM_ID = inject(PLATFORM_ID);

  // ✅ التأكد إننا في المتصفح قبل استخدام localStorage
  if (isPlatformBrowser(_PLATFORM_ID)) {
    const token = localStorage.getItem('token');
    if (token) {
      _auth.saveduser();
      return true;
    } else {
      // A route can send a guest somewhere other than login (the product page sends them to sign up).
      const redirectTo = (route.data?.['redirectTo'] as string) || '/login';
      _Router.navigateByUrl(redirectTo);
      return false;
    }
  } else {
    // لو مش في المتصفح (SSR أو build) نرجع false أو true حسب منطقك
    return false;
  }
};