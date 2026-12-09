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
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AuthService } from 'app/core/auth/auth.service';
import { ButtonComponent } from 'app/shared/components/button/button.component';
import { PageContainerComponent } from 'app/shared/components/page-layout/page-container/page-container.component';
import { PageContentComponent } from 'app/shared/components/page-layout/page-content/page-content.component';
import { PageHeaderComponent } from 'app/shared/components/page-layout/page-header/page-header.component';
import { ToastrService } from 'app/shared/components/toastr/toastr.service';
import { debounceTime, distinctUntilChanged, finalize } from 'rxjs';
import { TenantDetailDialogComponent } from './components/tenant-detail-dialog/tenant-detail-dialog.component';
import {
  TenantFormDialogComponent,
  TenantFormDialogResult,
} from './components/tenant-form-dialog/tenant-form-dialog.component';
import { TenantRotateKeysDialogComponent } from './components/tenant-rotate-keys-dialog/tenant-rotate-keys-dialog.component';
import { TenantSecretRevealDialogComponent } from './components/tenant-secret-reveal-dialog/tenant-secret-reveal-dialog.component';
import { TenantStatusConfirmDialogComponent } from './components/tenant-status-confirm-dialog/tenant-status-confirm-dialog.component';
import { TenantsService } from './tenants.service';
import { Tenant, TenantEnvironment, TenantKeyRotated } from './tenants.types';

export type TenantQuickFilter = 'all' | 'production' | 'sandbox' | 'inactive';

export interface TenantReadinessStep {
  key: string;
  label: string;
  icon: string;
  configured: boolean;
}

const AVATAR_TONES = [
  'bg-[#1E3A8A] text-white',
  'bg-[#2563EB] text-white',
  'bg-[#0EA5E9] text-white',
  'bg-[#DBEAFE] text-[#1E3A8A] dark:bg-primary-900/60 dark:text-primary-200',
] as const;

@Component({
  selector: 'admin-tenants',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DatePipe,
    ReactiveFormsModule,
    MatIconModule,
    MatMenuModule,
    MatTooltipModule,
    PageContainerComponent,
    PageHeaderComponent,
    PageContentComponent,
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

  protected readonly quickFilterControl = new FormControl<TenantQuickFilter>(
    'all',
    { nonNullable: true }
  );
  protected readonly quickFilter = signal<TenantQuickFilter>('all');
  protected readonly quickFilterOptions: ReadonlyArray<{
    key: TenantQuickFilter;
    label: string;
  }> = [
    { key: 'all', label: 'All' },
    { key: 'production', label: 'Production' },
    { key: 'sandbox', label: 'Sandbox' },
    { key: 'inactive', label: 'Inactive' },
  ];
  protected readonly searchControl = new FormControl<string>('', {
    nonNullable: true,
  });

  protected readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.total() / this.perPage()))
  );
  protected readonly rangeStart = computed(() =>
    this.total() === 0 ? 0 : (this.page() - 1) * this.perPage() + 1
  );
  protected readonly rangeEnd = computed(() =>
    Math.min(this.page() * this.perPage(), this.total())
  );
  protected readonly canGoPrevious = computed(() => this.page() > 1);
  protected readonly canGoNext = computed(
    () => this.page() < this.totalPages()
  );

  ngOnInit(): void {
    this.quickFilterControl.valueChanges
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe((value) => {
        this.quickFilter.set(value);
        this.page.set(1);
        this._fetchTenants();
      });

    this.searchControl.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntilDestroyed(this._destroyRef)
      )
      .subscribe((value) => {
        this.search.set(value.trim());
        this.page.set(1);
        this._fetchTenants();
      });

    this._fetchTenants();
  }

  protected setQuickFilter(value: TenantQuickFilter): void {
    if (this.quickFilterControl.value === value) {
      return;
    }
    this.quickFilterControl.setValue(value);
  }

  protected clearSearch(): void {
    this.searchControl.setValue('');
  }

  protected resetFilters(): void {
    this.searchControl.setValue('', { emitEvent: false });
    this.search.set('');
    this.quickFilterControl.setValue('all', { emitEvent: false });
    this.quickFilter.set('all');
    this.page.set(1);
    this._fetchTenants();
  }

  protected onRefresh(): void {
    this._fetchTenants();
  }

  protected toggleSort(field: string): void {
    if (this.sortField() === field) {
      this.sortDirection.update((dir) => (dir === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortField.set(field);
      this.sortDirection.set('asc');
    }
    this.page.set(1);
    this._fetchTenants();
  }

  protected goPrevious(): void {
    if (!this.canGoPrevious()) {
      return;
    }
    this.page.update((p) => p - 1);
    this._fetchTenants();
  }

  protected goNext(): void {
    if (!this.canGoNext()) {
      return;
    }
    this.page.update((p) => p + 1);
    this._fetchTenants();
  }

  protected getInitial(name: string): string {
    const trimmed = name.trim();
    return trimmed ? trimmed.charAt(0).toUpperCase() : '?';
  }

  protected getAvatarClass(tenant: Tenant): string {
    if (!tenant.isActive) {
      return 'bg-slate-200/90 text-slate-600 dark:bg-slate-700 dark:text-slate-300';
    }
    let hash = 0;
    for (let i = 0; i < tenant.appId.length; i++) {
      hash = (hash * 31 + tenant.appId.charCodeAt(i)) >>> 0;
    }
    return AVATAR_TONES[hash % AVATAR_TONES.length];
  }

  protected getReadinessSteps(tenant: Tenant): TenantReadinessStep[] {
    return [
      {
        key: 'vendor-account',
        label: tenant.vendorAccountId
          ? `Vendor account: ${tenant.vendorAccount?.name ?? 'Linked'}`
          : 'Vendor account not linked',
        icon: 'heroicons_outline:building-library',
        configured: Boolean(tenant.vendorAccountId),
      },
      {
        key: 'webhook-url',
        label: tenant.webhookUrl
          ? 'Webhook URL configured'
          : 'Webhook URL not set',
        icon: 'heroicons_outline:signal',
        configured: Boolean(tenant.webhookUrl),
      },
      {
        key: 'default-redirect-url',
        label: tenant.defaultRedirectUrl
          ? 'Default redirect URL configured'
          : 'Default redirect URL not set',
        icon: 'heroicons_outline:arrow-top-right-on-square',
        configured: Boolean(tenant.defaultRedirectUrl),
      },
    ];
  }

  protected getReadinessCount(tenant: Tenant): number {
    return (
      (tenant.vendorAccountId ? 1 : 0) +
      (tenant.webhookUrl ? 1 : 0) +
      (tenant.defaultRedirectUrl ? 1 : 0)
    );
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

    const quickFilter = this.quickFilterControl.value;
    const environment: TenantEnvironment | undefined =
      quickFilter === 'production' || quickFilter === 'sandbox'
        ? quickFilter
        : undefined;
    const isActive = quickFilter === 'inactive' ? false : undefined;

    this._tenantsService
      .getTenants({
        page: this.page(),
        perPage: this.perPage(),
        search: this.search() || undefined,
        sortField: this.sortField(),
        sortDirection: this.sortDirection(),
        environment,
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
