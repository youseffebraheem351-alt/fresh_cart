import { error } from 'console';
import { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { inject } from '@angular/core';
import { ToastrService } from 'ngx-toastr';

export const resErrorInterceptor: HttpInterceptorFn = (req, next) => {

  let _ToastrService =inject(ToastrService)
  return next(req).pipe(
    catchError((error)=>{
      const message = error?.error?.message;
      // A guest with no stored token is not "expired": keep their load free of that toast.
      const noStoredToken = typeof window === 'undefined' || !localStorage.getItem('token');
      const isExpiredToken = typeof message === 'string' && /expired token/i.test(message);
      if (!(isExpiredToken && noStoredToken)) {
        _ToastrService.error(message, 'FreshCart')
      }
      return throwError( ()=> error)
      
    })
  );
};
