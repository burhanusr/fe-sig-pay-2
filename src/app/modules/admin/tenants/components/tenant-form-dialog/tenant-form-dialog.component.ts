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
import {
  FormControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ApiError } from 'app/core/api/api.types';
import { DialogComponent } from 'app/shared/components/dialog/dialog.component';
import { DialogAction } from 'app/shared/components/dialog/dialog.types';
import { ToastrService } from 'app/shared/components/toastr/toastr.service';
import { finalize } from 'rxjs';
import { VendorsService } from '../../../vendors/vendors.service';
import { TenantsService } from '../../tenants.service';
import {
  Tenant,
  TenantCreated,
  TenantEnvironment,
} from '../../tenants.types';
import {
  applyTenantValidationErrors,
  buildTenantCreatePayload,
  buildTenantUpdatePayload,
  mergeBoundVendorAccountOption,
  TenantVendorAccountOption,
} from '../../tenants.util';

export interface TenantFormDialogData {
  tenant?: Tenant;
}

export interface TenantFormDialogResult {
  created?: TenantCreated;
  updated?: Tenant;
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HTTP_URL_PATTERN = /^https?:\/\/.+/i;

@Component({
  selector: 'admin-tenant-form-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    DialogComponent,
  ],
  templateUrl: './tenant-form-dialog.component.html',
})
export class TenantFormDialogComponent implements OnInit {
  private readonly _fb = inject(NonNullableFormBuilder);
  private readonly _tenantsService = inject(TenantsService);
  private readonly _vendorsService = inject(VendorsService);
  private readonly _dialogRef = inject(
    MatDialogRef<TenantFormDialogComponent, TenantFormDialogResult>
  );
  private readonly _data = inject<TenantFormDialogData | null>(
    MAT_DIALOG_DATA,
    {
      optional: true,
    }
  );
  private readonly _toastr = inject(ToastrService);
  private readonly _destroyRef = inject(DestroyRef);

  protected readonly tenant = this._data?.tenant;
  protected readonly isEditMode = Boolean(this.tenant);
  protected readonly submitting = signal<boolean>(false);
  protected readonly loadingOptions = signal<boolean>(false);
  protected readonly allVendorAccounts = signal<TenantVendorAccountOption[]>(
    []
  );
  protected readonly selectedEnvironment = signal<TenantEnvironment>(
    this.tenant?.environment ?? 'sandbox'
  );

  protected readonly environmentOptions: ReadonlyArray<{
    value: TenantEnvironment;
    label: string;
  }> = [
    { value: 'sandbox', label: 'Sandbox' },
    { value: 'production', label: 'Production' },
  ];

  protected readonly vendorAccountOptions = computed<
    TenantVendorAccountOption[]
  >(() => {
    const env = this.selectedEnvironment();
    const filtered = this.allVendorAccounts().filter((va) =>
      va.environments?.includes(env)
    );

    if (this.isEditMode) {
      return mergeBoundVendorAccountOption(
        filtered,
        this.tenant?.vendorAccount
      );
    }

    return filtered;
  });

  protected readonly form = this._fb.group({
    name: this._fb.control(this.tenant?.name ?? '', [
      Validators.required,
      Validators.maxLength(150),
    ]),
    appId: this._fb.control(
      {
        value: this.tenant?.appId ?? '',
        disabled: this.isEditMode,
      },
      [Validators.required, Validators.pattern(SLUG_PATTERN)]
    ),
    environment: this._fb.control<TenantEnvironment>(
      {
        value: this.tenant?.environment ?? 'sandbox',
        disabled: this.isEditMode,
      },
      [Validators.required]
    ),
    vendorAccountId: new FormControl<string | null>(
      this.tenant?.vendorAccountId ?? null,
      [Validators.required]
    ),
    webhookUrl: new FormControl<string | null>(
      this.tenant?.webhookUrl ?? null,
      [Validators.pattern(HTTP_URL_PATTERN)]
    ),
    defaultRedirectUrl: new FormControl<string | null>(
      this.tenant?.defaultRedirectUrl ?? null,
      [Validators.pattern(HTTP_URL_PATTERN)]
    ),
  });

  protected readonly actions = computed<DialogAction[]>(() => [
    {
      id: 'cancel',
      label: 'Cancel',
      variant: 'secondary',
      disabled: this.submitting(),
      callback: () => this._dialogRef.close(),
    },
    {
      id: 'submit',
      label: this.isEditMode ? 'Save Changes' : 'Create Tenant',
      color: 'primary',
      loading: this.submitting(),
      disabled: this.submitting(),
      callback: () => this.submit(),
    },
  ]);

  ngOnInit(): void {
    this.form.controls.environment.valueChanges
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe((env) => {
        this.selectedEnvironment.set(env);

        if (!this.isEditMode) {
          const currentAccountId = this.form.controls.vendorAccountId.value;
          if (currentAccountId) {
            const stillSupported = this.vendorAccountOptions().some(
              (opt) => opt.id === currentAccountId
            );
            if (!stillSupported) {
              this.form.controls.vendorAccountId.setValue(null);
            }
          }
        }
      });

    this._loadVendorAccountOptions();
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    const raw = this.form.getRawValue();

    if (this.isEditMode && this.tenant) {
      const payload = buildTenantUpdatePayload(raw);
      this._tenantsService
        .updateTenant(this.tenant.id, payload)
        .pipe(
          takeUntilDestroyed(this._destroyRef),
          finalize(() => this.submitting.set(false))
        )
        .subscribe({
          next: (updated) => {
            this._toastr.success(`Tenant "${updated.name}" updated.`);
            this._dialogRef.close({ updated });
          },
          error: (err: ApiError) => {
            applyTenantValidationErrors(this.form, err);
            this._toastr.error(err?.message || 'Failed to update tenant.');
          },
        });
      return;
    }

    const payload = buildTenantCreatePayload(raw);
    this._tenantsService
      .createTenant(payload)
      .pipe(
        takeUntilDestroyed(this._destroyRef),
        finalize(() => this.submitting.set(false))
      )
      .subscribe({
        next: (created) => {
          this._toastr.success(`Tenant "${created.name}" created.`);
          this._dialogRef.close({ created });
        },
        error: (err: ApiError) => {
          applyTenantValidationErrors(this.form, err);
          this._toastr.error(err?.message || 'Failed to create tenant.');
        },
      });
  }

  private _loadVendorAccountOptions(): void {
    this.loadingOptions.set(true);

    this._vendorsService
      .getVendorAccounts({ perPage: 100 })
      .pipe(
        takeUntilDestroyed(this._destroyRef),
        finalize(() => this.loadingOptions.set(false))
      )
      .subscribe({
        next: (res) => {
          const accounts = res.data ?? [];
          this.allVendorAccounts.set(
            accounts.map((va) => ({
              id: va.id,
              code: va.vendor?.code ?? va.id,
              name: va.name,
              environments: va.environments,
            }))
          );
        },
        error: () => {
          this.allVendorAccounts.set([]);
          this._toastr.error('Failed to load vendor account options.');
        },
      });
  }
}
