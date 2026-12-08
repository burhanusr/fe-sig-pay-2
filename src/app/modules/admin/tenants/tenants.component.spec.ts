import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { PaginatedResponse } from 'app/core/api/api.types';
import { AuthService } from 'app/core/auth/auth.service';
import { ToastrService } from 'app/shared/components/toastr/toastr.service';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { TenantStatusConfirmDialogComponent } from './components/tenant-status-confirm-dialog/tenant-status-confirm-dialog.component';
import { TenantsComponent } from './tenants.component';
import { TenantsService } from './tenants.service';
import { Tenant } from './tenants.types';

describe('TenantsComponent', () => {
  const sampleTenant: Tenant = {
    id: 'tenant-1',
    name: 'SIG ERP',
    appId: 'sig-erp',
    sandboxApiKey: 'pk_test_123',
    prodApiKey: 'pk_live_123',
    sandboxVendorAccountId: 'va-1',
    prodVendorAccountId: null,
    sandboxVendorAccount: {
      id: 'va-1',
      code: 'MIDTRANS_SBX',
      name: 'Midtrans Sandbox',
      environment: 'sandbox',
      isActive: true,
    },
    prodVendorAccount: null,
    sandboxWebhookUrl: null,
    prodWebhookUrl: null,
    sandboxDefaultRedirectUrl: null,
    prodDefaultRedirectUrl: null,
    isActive: true,
    createdAt: '2026-12-08T00:00:00Z',
    updatedAt: '2026-12-08T00:00:00Z',
  };

  let tenantsServiceMock: {
    getTenants: ReturnType<typeof vi.fn>;
    getTenant: ReturnType<typeof vi.fn>;
    updateTenantStatus: ReturnType<typeof vi.fn>;
  };
  let authServiceMock: {
    hasPermission: ReturnType<typeof vi.fn>;
  };
  let dialogMock: {
    open: ReturnType<typeof vi.fn>;
  };
  let toastrMock: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
  };

  function setup(canManage: boolean): TenantsComponent {
    tenantsServiceMock = {
      getTenants: vi.fn().mockReturnValue(
        of({
          data: [sampleTenant],
          total: 1,
          current_page: 1,
          per_page: 15,
        } as unknown as PaginatedResponse<Tenant[]>)
      ),
      getTenant: vi.fn().mockReturnValue(of(sampleTenant)),
      updateTenantStatus: vi
        .fn()
        .mockReturnValue(of({ ...sampleTenant, isActive: false })),
    };

    authServiceMock = {
      hasPermission: vi.fn((perm: string) => {
        if (perm === 'tenants.manage') {
          return canManage;
        }
        return true;
      }),
    };

    dialogMock = {
      open: vi.fn().mockReturnValue({
        afterClosed: () => of(true),
      }),
    };

    toastrMock = {
      success: vi.fn(),
      error: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: TenantsService, useValue: tenantsServiceMock },
        { provide: AuthService, useValue: authServiceMock },
        { provide: MatDialog, useValue: dialogMock },
        { provide: ToastrService, useValue: toastrMock },
      ],
    });

    const component = TestBed.runInInjectionContext(
      () => new TenantsComponent()
    );
    component.ngOnInit();
    return component;
  }

  it('disables canManage when user lacks tenants.manage while loading tenants', () => {
    const component = setup(false) as unknown as {
      canManage: () => boolean;
      tenants: () => Tenant[];
    };

    expect(component.canManage()).toBe(false);
    expect(component.tenants()).toEqual([sampleTenant]);
  });

  it('enables canManage for super_admin and opens confirmation dialog before deactivating', () => {
    const component = setup(true) as unknown as {
      canManage: () => boolean;
      toggleStatus: (tenant: Tenant) => void;
    };

    expect(component.canManage()).toBe(true);
    component.toggleStatus(sampleTenant);

    expect(dialogMock.open).toHaveBeenCalledWith(
      TenantStatusConfirmDialogComponent,
      expect.objectContaining({
        data: { tenant: sampleTenant },
      })
    );
    expect(tenantsServiceMock.updateTenantStatus).toHaveBeenCalledWith(
      'tenant-1',
      false
    );
    expect(toastrMock.success).toHaveBeenCalled();
  });

  it('re-activates an inactive tenant directly without confirmation dialog', () => {
    const component = setup(true) as unknown as {
      toggleStatus: (tenant: Tenant) => void;
    };

    const inactiveTenant: Tenant = { ...sampleTenant, isActive: false };
    tenantsServiceMock.updateTenantStatus.mockReturnValue(
      of({ ...inactiveTenant, isActive: true })
    );

    component.toggleStatus(inactiveTenant);

    expect(dialogMock.open).not.toHaveBeenCalled();
    expect(tenantsServiceMock.updateTenantStatus).toHaveBeenCalledWith(
      'tenant-1',
      true
    );
    expect(toastrMock.success).toHaveBeenCalled();
  });
});
