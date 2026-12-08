import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ToastrService } from 'app/shared/components/toastr/toastr.service';
import { of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TenantsService } from '../../tenants.service';
import { Tenant, TenantKeyRotated } from '../../tenants.types';
import { TenantRotateKeysDialogComponent } from './tenant-rotate-keys-dialog.component';

const MOCK_TENANT: Tenant = {
  id: 'ten-1',
  name: 'SIG Storefront',
  appId: 'app-sig-store',
  sandboxApiKey: 'pk_test_123',
  prodApiKey: 'pk_live_456',
  sandboxVendorAccountId: null,
  prodVendorAccountId: null,
  sandboxWebhookUrl: null,
  prodWebhookUrl: null,
  sandboxDefaultRedirectUrl: null,
  prodDefaultRedirectUrl: null,
  isActive: true,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};

const MOCK_ROTATED: TenantKeyRotated = {
  id: 'ten-1',
  appId: 'app-sig-store',
  environment: 'production',
  apiKey: 'pk_live_new',
  secretKey: 'sk_live_new',
  rotatedAt: '2026-12-08T08:00:00Z',
};

describe('TenantRotateKeysDialogComponent', () => {
  let component: TenantRotateKeysDialogComponent;
  let tenantsServiceMock: { rotateTenantKeys: ReturnType<typeof vi.fn> };
  let dialogRefMock: { close: ReturnType<typeof vi.fn> };
  let toastrMock: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    tenantsServiceMock = {
      rotateTenantKeys: vi.fn().mockReturnValue(of(MOCK_ROTATED)),
    };
    dialogRefMock = { close: vi.fn() };
    toastrMock = { success: vi.fn(), error: vi.fn() };

    TestBed.configureTestingModule({
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: { tenant: MOCK_TENANT } },
        { provide: MatDialogRef, useValue: dialogRefMock },
        { provide: TenantsService, useValue: tenantsServiceMock },
        { provide: ToastrService, useValue: toastrMock },
      ],
    });

    component = TestBed.runInInjectionContext(
      () => new TenantRotateKeysDialogComponent()
    );
  });

  it('defaults to sandbox environment', () => {
    expect((component as any).selectedEnvironment()).toBe('sandbox');
    expect((component as any).isSandbox()).toBe(true);
    expect((component as any).isProduction()).toBe(false);
  });

  it('switches to production and calls rotateTenantKeys with production', () => {
    (component as any).selectEnvironment('production');

    expect((component as any).selectedEnvironment()).toBe('production');
    expect((component as any).isProduction()).toBe(true);

    const rotateAction = (component as any)
      .actions()
      .find((a: any) => a.id === 'rotate');
    rotateAction.callback();

    expect(tenantsServiceMock.rotateTenantKeys).toHaveBeenCalledWith(
      'ten-1',
      'production'
    );
    expect(toastrMock.success).toHaveBeenCalled();
    expect(dialogRefMock.close).toHaveBeenCalledWith(MOCK_ROTATED);
  });

  it('sets inline error and keeps dialog open when rotation fails', () => {
    tenantsServiceMock.rotateTenantKeys.mockReturnValue(
      throwError(() => new Error('Server error'))
    );

    const rotateAction = (component as any)
      .actions()
      .find((a: any) => a.id === 'rotate');
    rotateAction.callback();

    expect((component as any).errorMessage()).toContain(
      'Failed to rotate API keys'
    );
    expect(toastrMock.error).toHaveBeenCalled();
    expect(dialogRefMock.close).not.toHaveBeenCalled();
  });
});
