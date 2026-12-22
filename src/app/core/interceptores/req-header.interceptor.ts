import { isPlatformBrowser } from '@angular/common';
import { HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { environment } from '../environment/environment';
import { currentToken } from '../services/token.store';

// Signing in, signing up and the password-recovery steps are the calls that
// must go out without a token; everything else carries the current one.
const PUBLIC_ENDPOINTS = [
  '/auth/signup',
  '/auth/signin',
  '/auth/forgotPasswords',
  '/auth/verifyResetCode',
  '/auth/resetPassword'
];

export const reqHeaderInterceptor: HttpInterceptorFn = (req, next) => {
  const _PLATFORM_ID = inject(PLATFORM_ID);

  if (!isPlatformBrowser(_PLATFORM_ID) || !req.url.startsWith(environment.baseUrl)) {
    return next(req);
  }

  if (PUBLIC_ENDPOINTS.some(path => req.url.includes(path))) {
    return next(req);
  }

  // Read at request time: a token stored by this sign-in, not one from page load.
  const token = currentToken();
  if (!token) {
    return next(req);
  }

  return next(req.clone({ setHeaders: { token } }));
};
