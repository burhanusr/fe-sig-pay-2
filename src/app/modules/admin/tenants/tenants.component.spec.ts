import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { PaginatedResponse } from 'app/core/api/api.types';
import { AuthService } from 'app/core/auth/auth.service';
import { ToastrService } from 'app/shared/components/toastr/toastr.service';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { TenantStatusConfirmDialogComponent } from './components/tenant-status-confirm-dialog/tenant-status-confirm-dialog.component';
import {
  TenantQuickFilter,
  TenantReadinessStep,
  TenantsComponent,
} from './tenants.component';
import { TenantsService } from './tenants.service';
import { Tenant } from './tenants.types';

describe('TenantsComponent', () => {
  const sampleTenant: Tenant = {
    id: 'tenant-1',
    name: 'SIG ERP',
    appId: 'sig-erp',
    environment: 'sandbox',
    apiKey: 'pk_test_123',
    vendorAccountId: 'va-1',
    vendorAccount: {
      id: 'va-1',
      code: 'SIMULATOR_DEFAULT',
      name: 'Simulator Default',
      environments: ['sandbox'],
    },
    webhookUrl: 'https://erp.example.com/webhooks/sig-pay',
    defaultRedirectUrl: null,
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

  it('fetches tenants exactly once on init and disables canManage when user lacks tenants.manage', () => {
    const component = setup(false) as unknown as {
      canManage: () => boolean;
      tenants: () => Tenant[];
    };

    expect(tenantsServiceMock.getTenants).toHaveBeenCalledTimes(1);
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

  it('wires segmented quick filters (All / Production / Sandbox / Inactive) to environment and isActive query params', () => {
    const component = setup(true) as unknown as {
      setQuickFilter: (value: TenantQuickFilter) => void;
    };

    component.setQuickFilter('production');
    expect(tenantsServiceMock.getTenants).toHaveBeenLastCalledWith(
      expect.objectContaining({
        environment: 'production',
        isActive: undefined,
        page: 1,
      })
    );

    component.setQuickFilter('sandbox');
    expect(tenantsServiceMock.getTenants).toHaveBeenLastCalledWith(
      expect.objectContaining({
        environment: 'sandbox',
        isActive: undefined,
        page: 1,
      })
    );

    component.setQuickFilter('inactive');
    expect(tenantsServiceMock.getTenants).toHaveBeenLastCalledWith(
      expect.objectContaining({
        environment: undefined,
        isActive: false,
        page: 1,
      })
    );

    component.setQuickFilter('all');
    expect(tenantsServiceMock.getTenants).toHaveBeenLastCalledWith(
      expect.objectContaining({
        environment: undefined,
        isActive: undefined,
        page: 1,
      })
    );
  });

  it('computes 3-step readiness for vendorAccount, webhookUrl, and defaultRedirectUrl', () => {
    const component = setup(false) as unknown as {
      getReadinessSteps: (tenant: Tenant) => TenantReadinessStep[];
      getReadinessCount: (tenant: Tenant) => number;
    };

    const steps = component.getReadinessSteps(sampleTenant);
    expect(steps).toHaveLength(3);
    expect(steps.map((s) => s.configured)).toEqual([true, true, false]);
    expect(component.getReadinessCount(sampleTenant)).toBe(2);
  });
});
