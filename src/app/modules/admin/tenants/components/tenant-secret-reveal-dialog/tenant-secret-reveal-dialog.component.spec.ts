import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TenantCreated, TenantKeyRotated } from '../../tenants.types';
import {
  TenantSecretRevealDialogComponent,
  TenantSecretRevealDialogData,
} from './tenant-secret-reveal-dialog.component';

const mockCreatedTenant: TenantCreated = {
  id: 'tenant-1',
  name: 'SIG Store',
  appId: 'sig-store',
  sandboxApiKey: 'pk_test_sandbox_123',
  prodApiKey: 'pk_live_prod_456',
  sandboxSecretKey: 'sk_test_sandbox_secret',
  prodSecretKey: 'sk_live_prod_secret',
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

const mockRotatedKey: TenantKeyRotated = {
  id: 'tenant-1',
  appId: 'sig-store',
  environment: 'production',
  apiKey: 'pk_live_rotated_999',
  secretKey: 'sk_live_rotated_secret',
  rotatedAt: '2026-02-01T12:00:00Z',
};

describe('TenantSecretRevealDialogComponent', () => {
  let component: TenantSecretRevealDialogComponent;
  let dialogRefMock: { close: ReturnType<typeof vi.fn>; disableClose: boolean };

  function setup(data: TenantSecretRevealDialogData): void {
    dialogRefMock = { close: vi.fn(), disableClose: false };

    TestBed.configureTestingModule({
      providers: [
        { provide: MatDialogRef, useValue: dialogRefMock },
        { provide: MAT_DIALOG_DATA, useValue: data },
      ],
    });

    component = TestBed.runInInjectionContext(
      () => new TenantSecretRevealDialogComponent()
    );
  }

  beforeEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders dual-environment credentials in Create mode with zero storage persistence', () => {
    const localSetSpy = vi.spyOn(Storage.prototype, 'setItem');
    setup({ mode: 'create', tenant: mockCreatedTenant });

    expect(dialogRefMock.disableClose).toBe(true);
    expect(component['isCreateMode']()).toBe(true);
    expect(component['createData']()?.sandboxApiKey).toBe(
      'pk_test_sandbox_123'
    );
    expect(component['createData']()?.sandboxSecretKey).toBe(
      'sk_test_sandbox_secret'
    );
    expect(component['createData']()?.prodApiKey).toBe('pk_live_prod_456');
    expect(component['createData']()?.prodSecretKey).toBe(
      'sk_live_prod_secret'
    );
    expect(localSetSpy).not.toHaveBeenCalled();

    localSetSpy.mockRestore();
  });

  it('renders single-environment credentials and rotatedAt in Rotate mode', () => {
    setup({
      mode: 'rotate',
      tenantName: 'SIG Store',
      rotated: mockRotatedKey,
    });

    expect(component['isCreateMode']()).toBe(false);
    expect(component['rotateData']()?.environment).toBe('production');
    expect(component['rotateData']()?.apiKey).toBe('pk_live_rotated_999');
    expect(component['rotateData']()?.secretKey).toBe('sk_live_rotated_secret');
    expect(component['rotateData']()?.rotatedAt).toBe('2026-02-01T12:00:00Z');
  });

  it('requires explicit confirmation before closing and clears local signal state on close', () => {
    setup({ mode: 'create', tenant: mockCreatedTenant });

    component['close']();
    expect(dialogRefMock.close).not.toHaveBeenCalled();

    component['confirmed'].set(true);
    component['close']();

    expect(component['state']()).toBeNull();
    expect(component['copiedField']()).toBeNull();
    expect(component['confirmed']()).toBe(false);
    expect(dialogRefMock.close).toHaveBeenCalledWith(true);
  });
});
