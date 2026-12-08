import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { VendorsService } from '../../vendors.service';
import { Vendor, VendorAccount } from '../../vendors.types';
import { VendorAccountsTabComponent } from './vendor-accounts-tab.component';

describe('VendorAccountsTabComponent', () => {
  let component: VendorAccountsTabComponent;
  let vendorApiMock: {
    getVendors: ReturnType<typeof vi.fn>;
    getVendorAccounts: ReturnType<typeof vi.fn>;
  };

  const vendors: Vendor[] = [
    {
      id: 'vendor-uuid-1',
      code: 'e2pay_fiuu',
      name: 'E2Pay / Fiuu',
      isActive: true,
    },
    {
      id: 'vendor-uuid-2',
      code: 'simulator',
      name: 'SIG Simulator',
      isActive: true,
    },
  ];

  const activeSandboxAccount: VendorAccount = {
    id: 'account-uuid-10',
    vendorId: 'vendor-uuid-1',
    vendor: {
      id: 'vendor-uuid-1',
      code: 'e2pay_fiuu',
      name: 'E2Pay / Fiuu',
      isActive: true,
    },
    code: 'fiuu_sandbox',
    name: 'Fiuu Sandbox',
    environment: 'sandbox',
    isActive: true,
    configuredCredentialKeys: ['merchantId', 'verifyKey', 'secretKey'],
    credentialsConfigured: true,
  };

  const inactiveProdAccount: VendorAccount = {
    id: 'account-uuid-11',
    vendorId: 'vendor-uuid-1',
    vendor: {
      id: 'vendor-uuid-1',
      code: 'e2pay_fiuu',
      name: 'E2Pay / Fiuu',
      isActive: true,
    },
    code: 'fiuu_prod',
    name: 'Fiuu Production',
    environment: 'production',
    isActive: false,
    configuredCredentialKeys: [],
    credentialsConfigured: false,
  };

  function setup(initialVendorId: string | null = null): void {
    vendorApiMock = {
      getVendors: vi.fn().mockReturnValue(
        of({
          data: vendors,
          current_page: 1,
          per_page: 100,
          last_page: 1,
          total: 2,
        })
      ),
      getVendorAccounts: vi.fn().mockReturnValue(
        of({
          data: [activeSandboxAccount, inactiveProdAccount],
          current_page: 1,
          per_page: 15,
          last_page: 1,
          total: 2,
        })
      ),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: VendorsService, useValue: vendorApiMock }],
    });
    TestBed.overrideComponent(VendorAccountsTabComponent, {
      set: { template: '', imports: [] },
    });

    const fixture = TestBed.createComponent(VendorAccountsTabComponent);
    if (initialVendorId !== null) {
      fixture.componentRef.setInput('initialVendorId', initialVendorId);
    }
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  beforeEach(() => {
    TestBed.resetTestingModule();
  });

  it('honors deep-link vendorId filter', () => {
    setup();
    (
      component as unknown as {
        vendorFilter: { setValue: (v: string) => void };
      }
    ).vendorFilter.setValue('vendor-uuid-1');

    expect(vendorApiMock.getVendorAccounts).toHaveBeenCalledWith(
      expect.objectContaining({
        vendorId: 'vendor-uuid-1',
      })
    );
  });

  it('renders strictly read-only columns with no actions column', () => {
    setup();
    const columns = (
      component as unknown as { columns: Array<{ key: string }> }
    ).columns;
    const keys = columns.map((c) => c.key);

    expect(keys).toEqual([
      'code',
      'name',
      'vendor',
      'environment',
      'updatedAt',
    ]);
    expect(keys).not.toContain('actions');
  });

  it('applies environment filter when changed', () => {
    setup();
    const ctrl = component as unknown as {
      environmentFilter: { setValue: (v: string) => void };
    };

    ctrl.environmentFilter.setValue('production');

    expect(vendorApiMock.getVendorAccounts).toHaveBeenLastCalledWith(
      expect.objectContaining({
        environment: 'production',
      })
    );
  });
});
