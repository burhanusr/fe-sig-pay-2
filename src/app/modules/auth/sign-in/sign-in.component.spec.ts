import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { ApiError } from 'app/core/api';

vi.mock('lottie-web', () => ({
  default: {
    loadAnimation: vi.fn(() => ({ destroy: vi.fn() })),
  },
}));
import { AuthService } from 'app/core/auth/auth.service';
import { AuthSignInComponent } from './sign-in.component';

describe('AuthSignInComponent', () => {
  let authServiceMock: {
    getCaptcha: ReturnType<typeof vi.fn>;
    getSsoStatus: ReturnType<typeof vi.fn>;
    signIn: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    authServiceMock = {
      getCaptcha: vi.fn(() =>
        of({ captchaId: 'cap-1', imageDataUri: 'data:image/svg+xml;base64,abc', expiresInSeconds: 180 })
      ),
      getSsoStatus: vi.fn(() => of({ activeProvider: 'local_rbac', ssoEnabled: false, ssoLoginUrl: null })),
      signIn: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: authServiceMock },
        { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: new Map() } } },
        { provide: Router, useValue: { navigateByUrl: vi.fn() } },
      ],
    });
  });

  it('should load CAPTCHA and SSO status on init, and refresh CAPTCHA on INVALID_CREDENTIALS', () => {
    const component = TestBed.runInInjectionContext(() => new AuthSignInComponent());
    component.ngOnInit();

    expect(authServiceMock.getCaptcha).toHaveBeenCalledTimes(1);
    expect(authServiceMock.getSsoStatus).toHaveBeenCalledTimes(1);
    expect(component.ssoStatus()?.ssoEnabled).toBe(false);

    authServiceMock.signIn.mockReturnValue(
      throwError(() => ({ errorCode: 'INVALID_CREDENTIALS', message: 'Invalid credentials.' }) as ApiError)
    );

    component.signInForm.setValue({
      email: 'admin@siglab.co.id',
      password: 'wrong',
      captchaCode: 'ABC12',
    });
    component.signIn();

    expect(authServiceMock.getCaptcha).toHaveBeenCalledTimes(2);
    expect(component.signInForm.controls.password.value).toBe('');
    expect(component.signInForm.controls.captchaCode.value).toBe('');
    expect(component.alert()?.type).toBe('error');
  });
});
