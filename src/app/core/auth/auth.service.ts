import { Injectable, computed, inject, signal } from '@angular/core';
import { ApiService } from 'app/core/api';
import { Observable, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  AuthPermission,
  AuthUser,
  CaptchaChallenge,
  LoginPayload,
  LoginResponse,
  SsoStatus,
} from './auth.types';

const ACCESS_TOKEN_KEY = 'sigpay_access_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _apiService = inject(ApiService);
  private readonly _currentUser = signal<AuthUser | null>(null);
  private readonly _accessToken = signal<string | null>(
    typeof localStorage !== 'undefined' ? localStorage.getItem(ACCESS_TOKEN_KEY) : null
  );

  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => !!this._accessToken() && !!this._currentUser());

  get accessToken(): string {
    return this._accessToken() ?? '';
  }

  hasPermission(permission?: AuthPermission | string): boolean {
    if (!permission) {
      return true;
    }

    const user = this._currentUser();
    if (!user) {
      return false;
    }

    return user.permissions.includes(permission as AuthPermission);
  }

  getCaptcha(): Observable<CaptchaChallenge> {
    return this._apiService.getData<CaptchaChallenge>(`${environment.apiUrl}/auth/captcha`);
  }

  getSsoStatus(): Observable<SsoStatus> {
    return this._apiService.getData<SsoStatus>(`${environment.apiUrl}/auth/sso-status`);
  }

  signIn(payload: LoginPayload): Observable<LoginResponse> {
    return this._apiService.postData<LoginResponse>(`${environment.apiUrl}/auth/login`, payload).pipe(
      tap((response) => {
        this._setToken(response.accessToken);
        this._currentUser.set(response.user);
      })
    );
  }

  fetchMe(): Observable<AuthUser> {
    return this._apiService.getData<AuthUser>(`${environment.apiUrl}/auth/me`).pipe(
      tap((user) => {
        this._currentUser.set(user);
      })
    );
  }

  signOut(): Observable<void> {
    const hasToken = !!this._accessToken();
    this.clearSession();

    if (!hasToken) {
      return of(undefined);
    }

    return this._apiService
      .postData<void>(`${environment.apiUrl}/auth/logout`, {})
      .pipe(catchError(() => of(undefined)));
  }

  clearSession(): void {
    this._accessToken.set(null);
    this._currentUser.set(null);
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
    }
  }

  check(): Observable<boolean> {
    if (!this._accessToken()) {
      return of(false);
    }

    if (this._currentUser()) {
      return of(true);
    }

    return this.fetchMe().pipe(
      map(() => true),
      catchError(() => {
        this.clearSession();
        return of(false);
      })
    );
  }

  private _setToken(token: string): void {
    this._accessToken.set(token);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(ACCESS_TOKEN_KEY, token);
    }
  }
}
