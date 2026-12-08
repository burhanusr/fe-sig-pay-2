import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ActivatedRoute, Router } from '@angular/router';
import { FuseAlertComponent, FuseAlertType } from '@fuse/components/alert';
import { ApiError } from 'app/core/api';
import { AuthService } from 'app/core/auth/auth.service';
import { CaptchaChallenge, SsoStatus } from 'app/core/auth/auth.types';
import { ButtonComponent } from 'app/shared/components/button/button.component';
import { LottieIconComponent } from 'app/shared/components/lottie-icon/lottie-icon.component';

@Component({
  selector: 'auth-sign-in',
  standalone: true,
  templateUrl: './sign-in.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FuseAlertComponent,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    ButtonComponent,
    LottieIconComponent,
  ],
})
export class AuthSignInComponent implements OnInit {
  @ViewChild('passwordInput') private readonly _passwordInput?: ElementRef<HTMLInputElement>;

  private readonly _activatedRoute = inject(ActivatedRoute);
  private readonly _authService = inject(AuthService);
  private readonly _formBuilder = inject(FormBuilder);
  private readonly _router = inject(Router);

  readonly isSubmitting = signal(false);
  readonly isPasswordHidden = signal(true);
  readonly loadingCaptcha = signal(false);
  readonly captcha = signal<CaptchaChallenge | null>(null);
  readonly ssoStatus = signal<SsoStatus | null>(null);
  readonly alert = signal<{ type: FuseAlertType; message: string } | null>(null);

  readonly signInForm = this._formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
    captchaCode: ['', [Validators.required]],
  });

  ngOnInit(): void {
    this.refreshCaptcha();
    this._loadSsoStatus();
  }

  togglePasswordVisibility(): void {
    this.isPasswordHidden.update((hidden) => !hidden);
  }

  refreshCaptcha(): void {
    this.loadingCaptcha.set(true);
    this._authService.getCaptcha().subscribe({
      next: (challenge) => {
        this.captcha.set(challenge);
        this.loadingCaptcha.set(false);
      },
      error: () => {
        this.loadingCaptcha.set(false);
      },
    });
  }

  signIn(): void {
    if (this.signInForm.invalid || this.isSubmitting() || !this.captcha()) {
      this.signInForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.alert.set(null);
    this.signInForm.disable();

    const { email, password, captchaCode } = this.signInForm.getRawValue();

    this._authService
      .signIn({
        email: email.trim(),
        password,
        captchaId: this.captcha()!.captchaId,
        captchaCode: captchaCode.trim(),
      })
      .subscribe({
        next: () => {
          const redirectUrl =
            this._activatedRoute.snapshot.queryParamMap.get('redirectURL') || '/admin/dashboard';
          void this._router.navigateByUrl(redirectUrl);
        },
        error: (error: ApiError) => {
          this.isSubmitting.set(false);
          this.signInForm.enable();
          this._handleLoginError(error);
        },
      });
  }

  signInWithSso(): void {
    const loginUrl = this.ssoStatus()?.ssoLoginUrl;
    if (loginUrl && typeof window !== 'undefined') {
      window.location.href = loginUrl;
    }
  }

  private _loadSsoStatus(): void {
    this._authService.getSsoStatus().subscribe({
      next: (status) => this.ssoStatus.set(status),
      error: () => this.ssoStatus.set(null),
    });
  }

  private _handleLoginError(error: ApiError): void {
    this.signInForm.controls.captchaCode.reset();
    this.refreshCaptcha();

    switch (error.errorCode) {
      case 'INVALID_CAPTCHA':
        this.alert.set({
          type: 'error',
          message: error.message || 'Invalid or expired CAPTCHA. Please try again.',
        });
        break;
      case 'INVALID_CREDENTIALS':
        this.signInForm.controls.password.reset();
        setTimeout(() => this._passwordInput?.nativeElement.focus(), 0);
        this.alert.set({
          type: 'error',
          message: error.message || 'Invalid email or password.',
        });
        break;
      case 'TOO_MANY_ATTEMPTS':
        this.alert.set({
          type: 'warning',
          message: error.message || 'Too many failed attempts. Please wait 5 minutes.',
        });
        break;
      case 'ACCOUNT_INACTIVE':
        this.alert.set({
          type: 'error',
          message: error.message || 'Your account is inactive. Contact an administrator.',
        });
        break;
      default:
        this.alert.set({
          type: 'error',
          message: error.message || 'An unexpected error occurred.',
        });
    }
  }
}
