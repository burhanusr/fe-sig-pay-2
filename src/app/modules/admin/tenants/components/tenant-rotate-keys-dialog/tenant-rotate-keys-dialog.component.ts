import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DialogComponent } from 'app/shared/components/dialog/dialog.component';
import { DialogAction } from 'app/shared/components/dialog/dialog.types';
import { ToastrService } from 'app/shared/components/toastr/toastr.service';
import { finalize } from 'rxjs';
import { TenantsService } from '../../tenants.service';
import {
  Tenant,
  TenantEnvironment,
  TenantKeyRotated,
} from '../../tenants.types';

export interface TenantRotateKeysDialogData {
  tenant: Tenant;
}

@Component({
  selector: 'admin-tenant-rotate-keys-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DialogComponent],
  templateUrl: './tenant-rotate-keys-dialog.component.html',
})
export class TenantRotateKeysDialogComponent {
  private readonly _dialogRef = inject(
    MatDialogRef<TenantRotateKeysDialogComponent, TenantKeyRotated>
  );
  private readonly _data = inject<TenantRotateKeysDialogData>(MAT_DIALOG_DATA);
  private readonly _tenantsService = inject(TenantsService);
  private readonly _toastr = inject(ToastrService);
  private readonly _destroyRef = inject(DestroyRef);

  protected readonly tenant = this._data.tenant;
  protected readonly selectedEnvironment = signal<TenantEnvironment>('sandbox');
  protected readonly submitting = signal<boolean>(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly isSandbox = computed(
    () => this.selectedEnvironment() === 'sandbox'
  );
  protected readonly isProduction = computed(
    () => this.selectedEnvironment() === 'production'
  );

  protected readonly actions = computed<DialogAction[]>(() => [
    {
      id: 'cancel',
      label: 'Cancel',
      variant: 'outline',
      disabled: this.submitting(),
      callback: () => this._dialogRef.close(),
    },
    {
      id: 'rotate',
      label: 'Rotate Keys',
      color: 'danger',
      loading: this.submitting(),
      disabled: this.submitting(),
      callback: () => this._rotateKeys(),
    },
  ]);

  protected selectEnvironment(environment: TenantEnvironment): void {
    if (this.submitting()) {
      return;
    }

    this.selectedEnvironment.set(environment);
    this.errorMessage.set(null);
  }

  private _rotateKeys(): void {
    if (this.submitting()) {
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set(null);

    this._tenantsService
      .rotateTenantKeys(this.tenant.id, this.selectedEnvironment())
      .pipe(
        takeUntilDestroyed(this._destroyRef),
        finalize(() => this.submitting.set(false))
      )
      .subscribe({
        next: (rotated) => {
          this._toastr.success(
            `${rotated.environment === 'production' ? 'Production' : 'Sandbox'} keys rotated for ${this.tenant.name}.`
          );
          this._dialogRef.close(rotated);
        },
        error: () => {
          const message = 'Failed to rotate API keys. Please try again.';
          this.errorMessage.set(message);
          this._toastr.error(message);
        },
      });
  }
}
