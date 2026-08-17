import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

const ADMIN_EMAIL = 'youseffebraheem351@gmail.com';

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  auth.saveduser();
  const user = auth.decodeduser;
  const allowed = user?.email?.toLowerCase() === ADMIN_EMAIL;
  return allowed ? true : router.createUrlTree(['/home']);
};
