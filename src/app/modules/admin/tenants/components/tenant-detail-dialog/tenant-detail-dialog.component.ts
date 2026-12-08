import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { BadgeComponent } from 'app/shared/components/badge/badge.component';
import { ButtonComponent } from 'app/shared/components/button/button.component';
import { DialogComponent } from 'app/shared/components/dialog/dialog.component';
import { DialogAction } from 'app/shared/components/dialog/dialog.types';
import { ToastrService } from 'app/shared/components/toastr/toastr.service';
import { finalize } from 'rxjs';
import { TenantsService } from '../../tenants.service';
import { Tenant } from '../../tenants.types';

export interface TenantDetailDialogData {
  tenantId: string;
  tenant?: Tenant;
}

@Component({
  selector: 'admin-tenant-detail-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DatePipe,
    MatIconModule,
    DialogComponent,
    BadgeComponent,
    ButtonComponent,
  ],
  templateUrl: './tenant-detail-dialog.component.html',
})
export class TenantDetailDialogComponent implements OnInit {
  private readonly _dialogRef = inject(
    MatDialogRef<TenantDetailDialogComponent>
  );
  private readonly _data = inject<TenantDetailDialogData>(MAT_DIALOG_DATA);
  private readonly _tenantsService = inject(TenantsService);
  private readonly _toastr = inject(ToastrService);
  private readonly _destroyRef = inject(DestroyRef);

  protected readonly tenant = signal<Tenant | null>(this._data.tenant ?? null);
  protected readonly loading = signal<boolean>(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly copiedKey = signal<'sandbox' | 'production' | null>(null);

  protected readonly actions = computed<DialogAction[]>(() => [
    {
      id: 'close',
      label: 'Close',
      variant: 'outline',
      callback: () => this._dialogRef.close(),
    },
  ]);

  ngOnInit(): void {
    this._tenantsService
      .getTenant(this._data.tenantId)
      .pipe(
        takeUntilDestroyed(this._destroyRef),
        finalize(() => this.loading.set(false))
      )
      .subscribe({
        next: (detail) => {
          this.tenant.set(detail);
          this.loadError.set(null);
        },
        error: () => {
          this.loadError.set('Failed to load tenant details.');
        },
      });
  }

  protected copyApiKey(env: 'sandbox' | 'production', value: string): void {
    if (!value) {
      return;
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(value).then(() => {
        this.copiedKey.set(env);
        this._toastr.success(
          `${env === 'sandbox' ? 'Sandbox' : 'Production'} API key copied.`
        );
        setTimeout(() => {
          if (this.copiedKey() === env) {
            this.copiedKey.set(null);
          }
        }, 2000);
      });
    }
  }
}
