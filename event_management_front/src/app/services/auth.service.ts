// src/app/services/auth.service.ts
import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { LoginResponse, UserItem } from 'src/app/models/auth.model';


@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = 'http://localhost:3000/api';
  private user = signal<UserItem | null>(
    localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')!) : null
  );
  private role = signal<'admin' | 'user' | null>(
    localStorage.getItem('roles') as 'admin' | 'user' ?? null
  );
  // Signals
  accessToken = signal<string | null>(localStorage.getItem('access_token'));
  refreshToken = signal<string | null>(localStorage.getItem('refresh_token'));

  isAuthenticated = computed(() => !!this.accessToken());

  constructor(private http: HttpClient) { }

  register(data: { name: string; email: string; password: string; role?: string }) {
    return this.http.post(`${this.apiUrl}/register`, data);
  }

  login(credentials: { email: string; password: string }): Observable<boolean> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials).pipe(
      map((res) => {
        if (res && res.access && res.refresh && res.user) {
          localStorage.setItem('access_token', res.access);
          localStorage.setItem('refresh_token', res.refresh);
          localStorage.setItem('user', JSON.stringify(res.user));
          localStorage.setItem('roles', res.user.role);

          this.accessToken.set(res.access);
          this.refreshToken.set(res.refresh);
          this.role.set(res.user.role as 'admin' | 'user');
          return true;
        }
        return false;
      }),
      catchError((err) => {
        return of(false);
      })
    );
  }

  getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  refresh(): Observable<{ accessToken: string }> {
    return this.http.post<{ accessToken: string }>(`${this.apiUrl}/refresh`, {
      refreshToken: this.refreshToken(),
    }).pipe(
      tap((res) => {
        this.accessToken.set(res.accessToken);
        localStorage.setItem('access_token', res.accessToken);
      })
    );
  }

  logout() {
    this.accessToken.set(null);
    this.refreshToken.set(null);
    this.user.set(null);
    this.role.set(null);
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    localStorage.removeItem('roles');
    sessionStorage.clear();
  }

  getUserRole(): 'admin' | 'user' | null {
    return this.role();
  }

  getUserId(): number | null {
    return this.user()?.id ?? null;
  }

  getAllUsers(): Observable<UserItem[]> {
    return this.http.get<UserItem[]>(`${this.apiUrl}/getuser`);
  }

  refreshAccessToken() {
    return this.http.post<{ accessToken: string }>(`${this.apiUrl}/refresh`, {
      refreshToken: this.refreshToken(),
    }).pipe(
      tap(response => {
        this.accessToken.set(response.accessToken);
        localStorage.setItem('accessToken', response.accessToken);
      })
    );
  }

}
