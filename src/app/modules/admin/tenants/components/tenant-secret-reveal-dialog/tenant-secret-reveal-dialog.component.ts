import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ButtonComponent } from 'app/shared/components/button/button.component';
import { DialogComponent } from 'app/shared/components/dialog/dialog.component';
import { DialogAction } from 'app/shared/components/dialog/dialog.types';
import { TenantCreated, TenantKeyRotated } from '../../tenants.types';

export type TenantSecretRevealDialogData =
  | {
      mode: 'create';
      tenant: TenantCreated;
    }
  | {
      mode: 'rotate';
      tenantName: string;
      rotated: TenantKeyRotated;
    };

@Component({
  selector: 'admin-tenant-secret-reveal-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatCheckboxModule, DialogComponent, ButtonComponent],
  templateUrl: './tenant-secret-reveal-dialog.component.html',
})
export class TenantSecretRevealDialogComponent {
  private readonly _dialogRef = inject(
    MatDialogRef<TenantSecretRevealDialogComponent, boolean>
  );
  private readonly _initialData =
    inject<TenantSecretRevealDialogData>(MAT_DIALOG_DATA);

  protected readonly state = signal<TenantSecretRevealDialogData | null>(
    this._initialData
  );
  protected readonly confirmed = signal<boolean>(false);
  protected readonly copiedField = signal<string | null>(null);

  protected readonly isCreateMode = computed(
    () => this.state()?.mode === 'create'
  );

  protected readonly credentials = computed(() => {
    const current = this.state();
    if (!current) {
      return null;
    }

    if (current.mode === 'create') {
      return {
        environment: current.tenant.environment,
        apiKey: current.tenant.apiKey,
        secretKey: current.tenant.secretKey,
        rotatedAt: null as string | null,
      };
    }

    return {
      environment: current.rotated.environment,
      apiKey: current.rotated.apiKey,
      secretKey: current.rotated.secretKey,
      rotatedAt: current.rotated.rotatedAt,
    };
  });

  protected readonly tenantName = computed(() => {
    const current = this.state();
    if (!current) {
      return '';
    }
    return current.mode === 'create' ? current.tenant.name : current.tenantName;
  });

  protected readonly actions = computed<DialogAction[]>(() => [
    {
      id: 'confirm-close',
      label: 'I Have Saved These Keys',
      color: 'primary',
      disabled: !this.confirmed(),
      callback: () => this.close(),
    },
  ]);

  constructor() {
    this._dialogRef.disableClose = true;
  }

  protected copyValue(field: string, value: string): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(value);
    }
    this.copiedField.set(field);
    setTimeout(() => {
      if (this.copiedField() === field) {
        this.copiedField.set(null);
      }
    }, 2000);
  }

  protected onConfirmedChange(checked: boolean): void {
    this.confirmed.set(checked);
  }

  protected close(): void {
    if (!this.confirmed()) {
      return;
    }

    this.state.set(null);
    this.copiedField.set(null);
    this.confirmed.set(false);
    this._dialogRef.close(true);
  }
}
