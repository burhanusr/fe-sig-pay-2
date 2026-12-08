import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { fuseAnimations } from '@fuse/animations';
import { FuseAlertComponent, FuseAlertType } from '@fuse/components/alert';
import { AuthService } from 'app/core/auth/auth.service';

@Component({
  selector: 'auth-sign-in',
  templateUrl: './sign-in.component.html',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: fuseAnimations,
  imports: [
    RouterLink,
    FuseAlertComponent,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
})
export class AuthSignInComponent {
  @ViewChild('passwordInput') private readonly _passwordInput?: ElementRef<HTMLInputElement>;

  private readonly _activatedRoute = inject(ActivatedRoute);
  private readonly _authService = inject(AuthService);
  private readonly _formBuilder = inject(FormBuilder);
  private readonly _router = inject(Router);

  // -----------------------------------------------------------------------------------------------------
  // @ State Signals
  // -----------------------------------------------------------------------------------------------------

  readonly isSubmitting = signal(false);
  readonly isPasswordHidden = signal(true);
  readonly alert = signal<{ type: FuseAlertType; message: string } | null>(null);

  readonly signInForm = this._formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  // -----------------------------------------------------------------------------------------------------
  // @ Public methods
  // -----------------------------------------------------------------------------------------------------

  /**
   * Toggle password field visibility
   */
  togglePasswordVisibility(): void {
    this.isPasswordHidden.update((hidden) => !hidden);
  }

  /**
   * Submit sign-in credentials
   */
  signIn(): void {
    if (this.signInForm.invalid || this.isSubmitting()) {
      this.signInForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.alert.set(null);
    this.signInForm.disable();

    this._authService.signIn(this.signInForm.getRawValue()).subscribe({
      next: () => {
        const redirectURL =
          this._activatedRoute.snapshot.queryParamMap.get('redirectURL') || '/signed-in-redirect';
        this._router.navigateByUrl(redirectURL);
      },
      error: (error) => {
        this.isSubmitting.set(false);
        this.signInForm.enable();

        // Clear only password and focus back to password input; preserve email
        this.signInForm.controls.password.reset();
        setTimeout(() => this._passwordInput?.nativeElement.focus(), 0);

        const errorMessage =
          error?.message ||
          'Invalid email or password. Please verify your SIG HRIS credentials.';

        this.alert.set({
          type: 'error',
          message: errorMessage,
        });
      },
    });
  }
}
