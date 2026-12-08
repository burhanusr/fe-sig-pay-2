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
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { AuthService } from 'app/core/auth/auth.service';
import { BadgeComponent } from 'app/shared/components/badge/badge.component';
import { ButtonComponent } from 'app/shared/components/button/button.component';
import {
  DataTableColumn,
  DataTableComponent,
  DataTablePageEvent,
  DataTableSortEvent,
} from 'app/shared/components/data-table/data-table.component';
import { DataToolbarComponent } from 'app/shared/components/data-toolbar/data-toolbar.component';
import { PageHeaderComponent } from 'app/shared/components/page-header/page-header.component';
import { ToastrService } from 'app/shared/components/toastr/toastr.service';
import { finalize } from 'rxjs';
import { TenantDetailDialogComponent } from './components/tenant-detail-dialog/tenant-detail-dialog.component';
import {
  TenantFormDialogComponent,
  TenantFormDialogResult,
} from './components/tenant-form-dialog/tenant-form-dialog.component';
import { TenantRotateKeysDialogComponent } from './components/tenant-rotate-keys-dialog/tenant-rotate-keys-dialog.component';
import { TenantSecretRevealDialogComponent } from './components/tenant-secret-reveal-dialog/tenant-secret-reveal-dialog.component';
import { TenantStatusConfirmDialogComponent } from './components/tenant-status-confirm-dialog/tenant-status-confirm-dialog.component';
import { TenantsService } from './tenants.service';
import { Tenant, TenantKeyRotated } from './tenants.types';

@Component({
  selector: 'admin-tenants',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    PageHeaderComponent,
    DataToolbarComponent,
    DataTableComponent,
    BadgeComponent,
    ButtonComponent,
  ],
  templateUrl: './tenants.component.html',
})
export class TenantsComponent implements OnInit {
  private readonly _tenantsService = inject(TenantsService);
  private readonly _authService = inject(AuthService);
  private readonly _dialog = inject(MatDialog);
  private readonly _toastr = inject(ToastrService);
  private readonly _destroyRef = inject(DestroyRef);

  protected readonly canManage = computed(() =>
    this._authService.hasPermission('tenants.manage')
  );

  protected readonly tenants = signal<Tenant[]>([]);
  protected readonly loading = signal<boolean>(false);
  protected readonly total = signal<number>(0);
  protected readonly page = signal<number>(1);
  protected readonly perPage = signal<number>(15);
  protected readonly search = signal<string>('');
  protected readonly sortField = signal<string>('name');
  protected readonly sortDirection = signal<'asc' | 'desc'>('asc');
  protected readonly pagination = computed(() => ({
    total: this.total(),
    page: this.page(),
    perPage: this.perPage(),
  }));
  protected readonly statusFilterControl = new FormControl<
    'all' | 'active' | 'inactive'
  >('all', { nonNullable: true });

  protected readonly columns = computed<DataTableColumn[]>(() => [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'appId', label: 'App ID', sortable: true },
    { key: 'sandboxVendorAccount', label: 'Sandbox Account', sortable: false },
    { key: 'prodVendorAccount', label: 'Production Account', sortable: false },
    { key: 'isActive', label: 'Status', sortable: true },
    { key: 'actions', label: 'Actions', sortable: false, align: 'right' },
  ]);

  ngOnInit(): void {
    this.statusFilterControl.valueChanges
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe(() => {
        this.page.set(1);
        this._fetchTenants();
      });

    this._fetchTenants();
  }

  protected onSearchChange(value: string): void {
    this.search.set(value);
    this.page.set(1);
    this._fetchTenants();
  }

  protected onPageChange(event: DataTablePageEvent): void {
    this.page.set(event.page);
    this.perPage.set(event.perPage);
    this._fetchTenants();
  }

  protected onSortChange(event: DataTableSortEvent): void {
    this.sortField.set(event.sortField);
    this.sortDirection.set(event.sortDirection === 'desc' ? 'desc' : 'asc');
    this.page.set(1);
    this._fetchTenants();
  }

  protected openCreateDialog(): void {
    if (!this.canManage()) {
      return;
    }

    const dialogRef = this._dialog.open<
      TenantFormDialogComponent,
      Record<string, never>,
      TenantFormDialogResult
    >(TenantFormDialogComponent, {
      width: '720px',
      maxWidth: '95vw',
      data: {},
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe((result) => {
        if (result?.created) {
          this._dialog.open(TenantSecretRevealDialogComponent, {
            width: '640px',
            maxWidth: '95vw',
            disableClose: true,
            data: {
              mode: 'create',
              tenant: result.created,
            },
          });
          this._fetchTenants();
        }
      });
  }

  protected openEditDialog(tenant: Tenant): void {
    if (!this.canManage()) {
      return;
    }

    const dialogRef = this._dialog.open<
      TenantFormDialogComponent,
      { tenant: Tenant },
      TenantFormDialogResult
    >(TenantFormDialogComponent, {
      width: '720px',
      maxWidth: '95vw',
      data: { tenant },
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe((result) => {
        if (result?.updated) {
          this._fetchTenants();
        }
      });
  }

  protected openDetailDialog(tenant: Tenant): void {
    this._dialog.open(TenantDetailDialogComponent, {
      width: '720px',
      maxWidth: '95vw',
      data: {
        tenantId: tenant.id,
        tenant,
      },
    });
  }

  protected openRotateKeysDialog(tenant: Tenant): void {
    if (!this.canManage()) {
      return;
    }

    const dialogRef = this._dialog.open(TenantRotateKeysDialogComponent, {
      width: '520px',
      maxWidth: '95vw',
      data: { tenant },
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe((rotated?: TenantKeyRotated) => {
        if (!rotated) {
          return;
        }

        this._fetchTenants();
        this._dialog.open(TenantSecretRevealDialogComponent, {
          width: '680px',
          maxWidth: '95vw',
          disableClose: true,
          data: {
            mode: 'rotate',
            tenantName: tenant.name,
            rotated,
          },
        });
      });
  }

  protected toggleStatus(tenant: Tenant): void {
    if (!this.canManage()) {
      return;
    }

    if (tenant.isActive) {
      const dialogRef = this._dialog.open(TenantStatusConfirmDialogComponent, {
        width: '480px',
        maxWidth: '95vw',
        data: { tenant },
      });

      dialogRef
        .afterClosed()
        .pipe(takeUntilDestroyed(this._destroyRef))
        .subscribe((confirmed: boolean) => {
          if (confirmed) {
            this._executeStatusUpdate(tenant, false);
          }
        });
      return;
    }

    this._executeStatusUpdate(tenant, true);
  }

  private _executeStatusUpdate(tenant: Tenant, isActive: boolean): void {
    this._tenantsService
      .updateTenantStatus(tenant.id, isActive)
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe({
        next: () => {
          this._toastr.success(
            isActive
              ? `${tenant.name} has been activated.`
              : `${tenant.name} has been deactivated.`
          );
          this._fetchTenants();
        },
        error: () => {
          this._toastr.error('Failed to update tenant status.');
        },
      });
  }

  private _fetchTenants(): void {
    this.loading.set(true);

    const statusFilter = this.statusFilterControl.value;
    const isActive =
      statusFilter === 'all' ? undefined : statusFilter === 'active';

    this._tenantsService
      .getTenants({
        page: this.page(),
        perPage: this.perPage(),
        search: this.search() || undefined,
        sortField: this.sortField(),
        sortDirection: this.sortDirection(),
        isActive,
      })
      .pipe(
        takeUntilDestroyed(this._destroyRef),
        finalize(() => this.loading.set(false))
      )
      .subscribe({
        next: (response) => {
          this.tenants.set(response.data ?? []);
          this.total.set(response.total ?? 0);
        },
        error: () => {
          this._toastr.error('Failed to load tenants.');
        },
      });
  }
}
