import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, switchMap, throwError } from 'rxjs';

const API_URL = 'http://localhost:3000/api'; // change to your backend

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('access_token');

  if (token) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        const refreshToken = localStorage.getItem('refresh_token');
        if (refreshToken) {
          const http = inject(HttpClient);
          return http.post<{ access: string }>(`${API_URL}/refresh`, { refresh: refreshToken }).pipe(
            switchMap((res) => {
              localStorage.setItem('access_token', res.access);
              const retryReq = req.clone({
                setHeaders: { Authorization: `Bearer ${res.access}` }
              });
              return next(retryReq);
            }),
            catchError(refreshErr => {
              localStorage.clear();
              return throwError(() => refreshErr);
            })
          );
        }
      }

      return throwError(() => error);
    })
  );
};
