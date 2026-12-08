import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpRequest,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'app/core/auth/auth.service';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';

const PUBLIC_API_SEGMENTS = ['/checkout/', '/auth/login', '/auth/captcha', '/auth/sso-status'];

export const authInterceptor = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const isApiRequest = req.url.startsWith(environment.apiUrl);
  const isPublicEndpoint = PUBLIC_API_SEGMENTS.some((segment) => req.url.includes(segment));

  let outgoingReq = req;
  if (isApiRequest && !isPublicEndpoint && authService.accessToken) {
    outgoingReq = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${authService.accessToken}`),
    });
  }

  return next(outgoingReq).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        isApiRequest &&
        !isPublicEndpoint
      ) {
        authService.clearSession();
        void router.navigate(['/sign-in']);
      }

      return throwError(() => error);
    })
  );
};
