import { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { inject } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { TranslationService } from '../i18n/translation.service';

// The API answers a stale stored token with "Expired Token, please login again".
// That is not something to show a visitor: the dead session is dropped silently and
// they carry on as a guest.
const EXPIRED_TOKEN = /(expired|invalid|not\s*valid)\s*(auth\s*)?token|token\s*(is\s*)?(expired|invalid|not\s*valid)/i;
const GUEST_RESET_FLAG = 'guest-reset-done';

function clearStoredSession(): boolean {
  if (typeof window === 'undefined') return false;
  let hadToken = false;
  try {
    hadToken = !!localStorage.getItem('token');
    localStorage.removeItem('token');
    localStorage.removeItem('auth-user');
    sessionStorage.removeItem('token');
  } catch {
    /* storage unavailable */
  }
  return hadToken;
}

export const resErrorInterceptor: HttpInterceptorFn = (req, next) => {

  const _ToastrService = inject(ToastrService)
  const i18n = inject(TranslationService)

  return next(req).pipe(
    catchError((error)=>{
      const message = error?.error?.message;

      if (typeof message === 'string' && EXPIRED_TOKEN.test(message)) {
        const hadToken = clearStoredSession();
        // A page that already rendered as signed-in needs one reload to show guest state.
        if (hadToken && typeof window !== 'undefined') {
          try {
            if (!sessionStorage.getItem(GUEST_RESET_FLAG)) {
              sessionStorage.setItem(GUEST_RESET_FLAG, '1');
              window.location.reload();
            }
          } catch {
            /* storage unavailable */
          }
        }
        return throwError( ()=> error)
      }

      if (typeof message === 'string' && message) {
        _ToastrService.error(i18n.api(message), 'FreshCart')
      }
      return throwError( ()=> error)

    })
  );
};
