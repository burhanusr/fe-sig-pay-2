import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable, firstValueFrom, of } from 'rxjs';
import { vi } from 'vitest';
import { environment } from '../../../environments/environment';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';
import { AuthUser } from './auth.types';
import { AuthGuard } from './guards/auth.guard';
import { NoAuthGuard } from './guards/noAuth.guard';
import { PermissionGuard } from './guards/permission.guard';

const MOCK_USER: AuthUser = {
  id: '0195-user',
  name: 'Operator User',
  email: 'operator@siglab.co.id',
  role: 'operator',
  permissions: ['tenants.view', 'payments.view', 'payments.create_demo', 'webhooks.retry'],
  authProvider: 'local_rbac',
  lastLoginAt: null,
};

describe('Core Auth, Interceptor & Guards', () => {
  let authService: AuthService;
  let httpClient: HttpClient;
  let httpMock: HttpTestingController;
  let router: { parseUrl: ReturnType<typeof vi.fn>; navigate: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    localStorage.clear();
    router = {
      parseUrl: vi.fn((url: string) => ({ url }) as unknown as UrlTree),
      navigate: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: Router, useValue: router },
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });

    authService = TestBed.inject(AuthService);
    httpClient = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should persist token and hydrate user on signIn', async () => {
    const signInPromise = firstValueFrom(
      authService.signIn({
        email: 'operator@siglab.co.id',
        password: 'secret',
        captchaId: 'cap-1',
        captchaCode: 'ABC12',
      })
    );

    const req = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({
      success: true,
      message: 'OK',
      data: {
        accessToken: 'token-123',
        tokenType: 'Bearer',
        expiresIn: 28800,
        user: MOCK_USER,
      },
    });

    await signInPromise;
    expect(localStorage.getItem('sigpay_access_token')).toBe('token-123');
    expect(authService.isAuthenticated()).toBe(true);
    expect(authService.hasPermission('payments.create_demo')).toBe(true);
    expect(authService.hasPermission('tenants.manage')).toBe(false);
  });

  it('should attach Bearer token to admin API requests but NEVER to /checkout/ requests', () => {
    localStorage.setItem('sigpay_access_token', 'admin-token');
    const freshService = TestBed.inject(AuthService);
    (freshService as unknown as { _accessToken: { set: (v: string) => void } })._accessToken.set(
      'admin-token'
    );

    httpClient.get(`${environment.apiUrl}/admin/payments`).subscribe();
    const adminReq = httpMock.expectOne(`${environment.apiUrl}/admin/payments`);
    expect(adminReq.request.headers.get('Authorization')).toBe('Bearer admin-token');
    adminReq.flush({ success: true, data: [] });

    httpClient.get(`${environment.apiUrl}/checkout/tok-abc`).subscribe();
    const checkoutReq = httpMock.expectOne(`${environment.apiUrl}/checkout/tok-abc`);
    expect(checkoutReq.request.headers.has('Authorization')).toBe(false);
    checkoutReq.flush({ success: true, data: {} });
  });

  it('should redirect to /sign-in on 401 for admin API but NOT for /checkout/', () => {
    (authService as unknown as { _accessToken: { set: (v: string) => void } })._accessToken.set(
      'admin-token'
    );

    httpClient.get(`${environment.apiUrl}/checkout/tok-abc`).subscribe({ error: () => {} });
    const checkoutReq = httpMock.expectOne(`${environment.apiUrl}/checkout/tok-abc`);
    checkoutReq.flush({ message: 'Unauthorized' }, { status: 401, statusText: 'Unauthorized' });
    expect(router.navigate).not.toHaveBeenCalled();

    httpClient.get(`${environment.apiUrl}/admin/tenants`).subscribe({ error: () => {} });
    const adminReq = httpMock.expectOne(`${environment.apiUrl}/admin/tenants`);
    adminReq.flush({ message: 'Unauthenticated' }, { status: 401, statusText: 'Unauthorized' });
    expect(router.navigate).toHaveBeenCalledWith(['/sign-in']);
  });

  it('should enforce AuthGuard, NoAuthGuard, and PermissionGuard', async () => {
    vi.spyOn(authService, 'check').mockReturnValue(of(false));
    const authResult = await firstValueFrom(
      TestBed.runInInjectionContext(
        () =>
          AuthGuard(
            {} as ActivatedRouteSnapshot,
            { url: '/admin/tenants' } as RouterStateSnapshot
          ) as Observable<boolean | UrlTree>
      )
    );
    expect(router.parseUrl).toHaveBeenCalledWith('sign-in?redirectURL=/admin/tenants');
    expect(authResult).toBeTruthy();

    vi.spyOn(authService, 'check').mockReturnValue(of(true));
    const noAuthResult = await firstValueFrom(
      TestBed.runInInjectionContext(
        () =>
          NoAuthGuard(
            {} as ActivatedRouteSnapshot,
            { url: '/sign-in' } as RouterStateSnapshot
          ) as Observable<boolean | UrlTree>
      )
    );
    expect(router.parseUrl).toHaveBeenCalledWith('');
    expect(noAuthResult).toBeTruthy();

    (authService as unknown as { _currentUser: { set: (u: AuthUser) => void } })._currentUser.set(
      MOCK_USER
    );
    const allowed = TestBed.runInInjectionContext(() =>
      PermissionGuard(
        { data: { permission: 'payments.view' } } as unknown as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot
      )
    );
    expect(allowed).toBe(true);

    TestBed.runInInjectionContext(() =>
      PermissionGuard(
        { data: { permission: 'tenants.manage' } } as unknown as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot
      )
    );
    expect(router.parseUrl).toHaveBeenCalledWith('/error/403');
  });
});
