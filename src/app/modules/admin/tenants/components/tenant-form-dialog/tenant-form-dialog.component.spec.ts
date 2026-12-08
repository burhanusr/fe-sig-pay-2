import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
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
  sandboxApiKey: 'pk_test_123',
  prodApiKey: 'pk_live_123',
  sandboxVendorAccountId: 'va-sb-inactive',
  prodVendorAccountId: 'va-pr-1',
  sandboxVendorAccount: {
    id: 'va-sb-inactive',
    code: 'DOKU-SB-OLD',
    name: 'DOKU Sandbox Old',
    environment: 'sandbox',
    isActive: false,
  },
  prodVendorAccount: {
    id: 'va-pr-1',
    code: 'DOKU-PR-1',
    name: 'DOKU Production',
    environment: 'production',
    isActive: true,
  },
  sandboxWebhookUrl: 'https://sandbox.example.com/webhook',
  prodWebhookUrl: 'https://prod.example.com/webhook',
  sandboxDefaultRedirectUrl: 'https://sandbox.example.com/return',
  prodDefaultRedirectUrl: 'https://prod.example.com/return',
  isActive: true,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};

describe('TenantFormDialogComponent', () => {
  let fixture: ComponentFixture<TenantFormDialogComponent>;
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
      getVendorAccounts: vi
        .fn()
        .mockImplementation((query: { environment?: string }) => {
          if (query?.environment === 'sandbox') {
            return of({
              data: [
                {
                  id: 'va-sb-1',
                  code: 'DOKU-SB-1',
                  name: 'DOKU Sandbox Active',
                  environment: 'sandbox',
                  isActive: true,
                },
              ],
              total: 1,
              current_page: 1,
              per_page: 100,
              last_page: 1,
            });
          }
          return of({
            data: [
              {
                id: 'va-pr-1',
                code: 'DOKU-PR-1',
                name: 'DOKU Production',
                environment: 'production',
                isActive: true,
              },
            ],
            total: 1,
            current_page: 1,
            per_page: 100,
            last_page: 1,
          });
        }),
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

  it('creates a tenant in Create mode and closes with the created tenant', async () => {
    await setup({});
    const created: TenantCreated = {
      ...mockTenant,
      sandboxSecretKey: 'sk_test_secret',
      prodSecretKey: 'sk_live_secret',
    };
    tenantsServiceMock.createTenant.mockReturnValue(of(created));

    component['form'].patchValue({
      name: 'New App',
      appId: 'new-app',
      sandboxVendorAccountId: 'va-sb-1',
      prodVendorAccountId: null,
    });
    component['submit']();

    expect(tenantsServiceMock.createTenant).toHaveBeenCalledWith({
      name: 'New App',
      appId: 'new-app',
      sandboxVendorAccountId: 'va-sb-1',
      prodVendorAccountId: null,
      sandboxWebhookUrl: null,
      prodWebhookUrl: null,
      sandboxDefaultRedirectUrl: null,
      prodDefaultRedirectUrl: null,
    });
    expect(dialogRefMock.close).toHaveBeenCalledWith({ created });
  });

  it('disables appId on Edit mode and preserves inactive bound vendor account with (Inactive)', async () => {
    await setup({ tenant: mockTenant });

    expect(component['isEditMode']).toBe(true);
    expect(component['form'].controls.appId.disabled).toBe(true);

    const sandboxOptions = component['sandboxOptions']();
    const inactiveOption = sandboxOptions.find(
      (o) => o.id === 'va-sb-inactive'
    );
    expect(inactiveOption).toBeDefined();
  });

  it('sends explicit null for cleared nullable fields and excludes isActive on Edit', async () => {
    await setup({ tenant: mockTenant });
    tenantsServiceMock.updateTenant.mockReturnValue(of(mockTenant));

    component['form'].patchValue({
      name: 'SIG Store Updated',
      sandboxVendorAccountId: null,
      sandboxWebhookUrl: '',
      prodDefaultRedirectUrl: null,
    });
    component['submit']();

    expect(tenantsServiceMock.updateTenant).toHaveBeenCalledWith('tenant-1', {
      name: 'SIG Store Updated',
      sandboxVendorAccountId: null,
      prodVendorAccountId: 'va-pr-1',
      sandboxWebhookUrl: null,
      prodWebhookUrl: 'https://prod.example.com/webhook',
      sandboxDefaultRedirectUrl: 'https://sandbox.example.com/return',
      prodDefaultRedirectUrl: null,
    });
    const sentPayload = tenantsServiceMock.updateTenant.mock.calls[0][1];
    expect('isActive' in sentPayload).toBe(false);
    expect('appId' in sentPayload).toBe(false);
  });

  it('maps backend validationErrors onto corresponding form controls', async () => {
    await setup({});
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
    });
    component['submit']();

    expect(component['form'].controls.appId.hasError('serverError')).toBe(true);
    expect(component['form'].controls.appId.getError('serverError')).toBe(
      'App ID has already been taken.'
    );
  });
});
