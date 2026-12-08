import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DialogComponent } from 'app/shared/components/dialog/dialog.component';
import { DialogAction } from 'app/shared/components/dialog/dialog.types';
import { Tenant } from '../../tenants.types';

export interface TenantStatusConfirmDialogData {
  tenant: Tenant;
}

@Component({
  selector: 'admin-tenant-status-confirm-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DialogComponent],
  templateUrl: './tenant-status-confirm-dialog.component.html',
})
export class TenantStatusConfirmDialogComponent {
  private readonly _dialogRef = inject(
    MatDialogRef<TenantStatusConfirmDialogComponent>
  );
  private readonly _data =
    inject<TenantStatusConfirmDialogData>(MAT_DIALOG_DATA);

  protected readonly tenant = this._data.tenant;

  protected readonly actions = computed<DialogAction[]>(() => [
    {
      id: 'cancel',
      label: 'Cancel',
      variant: 'outline',
      callback: () => this._dialogRef.close(false),
    },
    {
      id: 'deactivate',
      label: 'Deactivate Tenant',
      color: 'danger',
      callback: () => this._dialogRef.close(true),
    },
  ]);
}
