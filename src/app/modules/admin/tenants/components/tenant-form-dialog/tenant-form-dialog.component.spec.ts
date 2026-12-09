import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ApiError } from 'app/core/api/api.types';
import { ToastrService } from 'app/shared/components/toastr/toastr.service';
import { of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { VendorsService } from '../../../vendors/vendors.service';
import { TenantsService } from '../../tenants.service';
import { Tenant, TenantCreated } from '../../tenants.types';
import { TenantFormDialogComponent } from './tenant-form-dialog.component';

const mockTenant: Tenant = {
  id: 'tenant-1',
  name: 'SIG Store',
  appId: 'sig-store',
  environment: 'sandbox',
  apiKey: 'pk_test_123',
  vendorAccountId: 'va-sb-bound',
  vendorAccount: {
    id: 'va-sb-bound',
    code: 'DOKU-SB-OLD',
    name: 'DOKU Sandbox Old',
    environments: ['sandbox'],
  },
  webhookUrl: 'https://sandbox.example.com/webhook',
  defaultRedirectUrl: 'https://sandbox.example.com/return',
  isActive: true,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};

describe('TenantFormDialogComponent', () => {
  let component: TenantFormDialogComponent;
  let tenantsServiceMock: {
    createTenant: ReturnType<typeof vi.fn>;
    updateTenant: ReturnType<typeof vi.fn>;
  };
  let vendorsServiceMock: {
    getVendorAccounts: ReturnType<typeof vi.fn>;
  };
  let dialogRefMock: { close: ReturnType<typeof vi.fn> };
  let toastrMock: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
  };

  function setup(data: { tenant?: Tenant } = {}): void {
    tenantsServiceMock = {
      createTenant: vi.fn(),
      updateTenant: vi.fn(),
    };
    vendorsServiceMock = {
      getVendorAccounts: vi.fn().mockReturnValue(
        of({
          data: [
            {
              id: 'va-sb-1',
              vendorId: 'v-sim',
              vendor: { id: 'v-sim', code: 'simulator', name: 'Simulator' },
              name: 'Simulator Sandbox',
              environments: ['sandbox'],
              createdAt: '2026-01-01T00:00:00Z',
              updatedAt: '2026-01-01T00:00:00Z',
            },
            {
              id: 'va-e2pay',
              vendorId: 'v-e2pay',
              vendor: { id: 'v-e2pay', code: 'e2pay', name: 'E2Pay' },
              name: 'E2Pay Multi-Env',
              environments: ['sandbox', 'production'],
              createdAt: '2026-01-01T00:00:00Z',
              updatedAt: '2026-01-01T00:00:00Z',
            },
            {
              id: 'va-pr-1',
              vendorId: 'v-doku',
              vendor: { id: 'v-doku', code: 'DOKU-PR-1', name: 'DOKU' },
              name: 'DOKU Production',
              environments: ['production'],
              createdAt: '2026-01-01T00:00:00Z',
              updatedAt: '2026-01-01T00:00:00Z',
            },
          ],
          total: 3,
          current_page: 1,
          per_page: 100,
          last_page: 1,
        })
      ),
    };
    dialogRefMock = { close: vi.fn() };
    toastrMock = { success: vi.fn(), error: vi.fn() };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideNoopAnimations(),
        { provide: TenantsService, useValue: tenantsServiceMock },
        { provide: VendorsService, useValue: vendorsServiceMock },
        { provide: MatDialogRef, useValue: dialogRefMock },
        { provide: MAT_DIALOG_DATA, useValue: data },
        { provide: ToastrService, useValue: toastrMock },
      ],
    });

    component = TestBed.runInInjectionContext(
      () => new TenantFormDialogComponent()
    );
    component.ngOnInit();
  }

  beforeEach(() => {
    TestBed.resetTestingModule();
  });

  it('creates a tenant in Create mode and closes with the created tenant', () => {
    setup({});
    const created: TenantCreated = {
      ...mockTenant,
      secretKey: 'sk_test_secret',
    };
    tenantsServiceMock.createTenant.mockReturnValue(of(created));

    component['form'].patchValue({
      name: 'New App',
      appId: 'new-app',
      environment: 'sandbox',
      vendorAccountId: 'va-sb-1',
    });
    component['submit']();

    expect(tenantsServiceMock.createTenant).toHaveBeenCalledWith({
      name: 'New App',
      appId: 'new-app',
      environment: 'sandbox',
      vendorAccountId: 'va-sb-1',
      webhookUrl: null,
      defaultRedirectUrl: null,
    });
    expect(dialogRefMock.close).toHaveBeenCalledWith({ created });
  });

  it('filters vendorAccountOptions by selected environment and resets unsupported selection when switching environment', () => {
    setup({});

    expect(component['vendorAccountOptions']().map((o) => o.id)).toEqual([
      'va-sb-1',
      'va-e2pay',
    ]);

    component['form'].controls.vendorAccountId.setValue('va-sb-1');
    component['form'].controls.environment.setValue('production');

    expect(component['vendorAccountOptions']().map((o) => o.id)).toEqual([
      'va-e2pay',
      'va-pr-1',
    ]);
    expect(component['form'].controls.vendorAccountId.value).toBeNull();

    // Multi-env account is preserved when switching back to sandbox
    component['form'].controls.vendorAccountId.setValue('va-e2pay');
    component['form'].controls.environment.setValue('sandbox');
    expect(component['form'].controls.vendorAccountId.value).toBe('va-e2pay');
  });

  it('disables appId and environment on Edit mode and preserves bound vendor account when missing from filtered list', () => {
    setup({ tenant: mockTenant });

    expect(component['isEditMode']).toBe(true);
    expect(component['form'].controls.appId.disabled).toBe(true);
    expect(component['form'].controls.environment.disabled).toBe(true);

    const options = component['vendorAccountOptions']();
    const boundOption = options.find((o) => o.id === 'va-sb-bound');
    expect(boundOption).toBeDefined();
    expect(boundOption?.name).toBe('DOKU Sandbox Old');
  });

  it('sends explicit null for cleared nullable fields and excludes appId, environment, and isActive on Edit', () => {
    setup({ tenant: mockTenant });
    tenantsServiceMock.updateTenant.mockReturnValue(of(mockTenant));

    component['form'].patchValue({
      name: 'SIG Store Updated',
      vendorAccountId: 'va-sb-1',
      webhookUrl: '',
      defaultRedirectUrl: null,
    });
    component['submit']();

    expect(tenantsServiceMock.updateTenant).toHaveBeenCalledWith('tenant-1', {
      name: 'SIG Store Updated',
      vendorAccountId: 'va-sb-1',
      webhookUrl: null,
      defaultRedirectUrl: null,
    });
    const sentPayload = tenantsServiceMock.updateTenant.mock.calls[0][1];
    expect('isActive' in sentPayload).toBe(false);
    expect('appId' in sentPayload).toBe(false);
    expect('environment' in sentPayload).toBe(false);
  });

  it('maps backend validationErrors onto corresponding form controls', () => {
    setup({});
    const apiError: ApiError = {
      errorCode: 'VALIDATION_ERROR',
      message: 'Validation failed',
      status: 422,
      validationErrors: [
        { field: 'appId', message: 'App ID has already been taken.' },
      ],
    };
    tenantsServiceMock.createTenant.mockReturnValue(throwError(() => apiError));

    component['form'].patchValue({
      name: 'Dup App',
      appId: 'dup-app',
      environment: 'sandbox',
      vendorAccountId: 'va-sb-1',
    });
    component['submit']();

    expect(component['form'].controls.appId.hasError('serverError')).toBe(true);
    expect(component['form'].controls.appId.getError('serverError')).toBe(
      'App ID has already been taken.'
    );
  });

  it('maps 422 VENDOR_ACCOUNT_ENVIRONMENT_NOT_CONFIGURED to vendorAccountId', () => {
    setup({});
    const apiError: ApiError = {
      errorCode: 'VENDOR_ACCOUNT_ENVIRONMENT_NOT_CONFIGURED',
      message: 'Selected vendor account is not configured for production.',
      status: 422,
    };
    tenantsServiceMock.createTenant.mockReturnValue(throwError(() => apiError));

    component['form'].patchValue({
      name: 'Env App',
      appId: 'env-app',
      environment: 'production',
      vendorAccountId: 'va-pr-1',
    });
    component['submit']();

    expect(
      component['form'].controls.vendorAccountId.hasError('serverError')
    ).toBe(true);
    expect(
      component['form'].controls.vendorAccountId.getError('serverError')
    ).toBe('Selected vendor account is not configured for production.');
  });
});
