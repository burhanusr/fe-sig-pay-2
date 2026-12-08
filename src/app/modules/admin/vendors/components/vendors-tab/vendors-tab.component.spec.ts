import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { VendorsService } from '../../vendors.service';
import { Vendor } from '../../vendors.types';
import { VendorsTabComponent } from './vendors-tab.component';

describe('VendorsTabComponent', () => {
  let component: VendorsTabComponent;
  let vendorApiMock: {
    getVendors: ReturnType<typeof vi.fn>;
  };
  let dialogMock: {
    open: ReturnType<typeof vi.fn>;
  };

  const activeVendor: Vendor = {
    id: 'vendor-uuid-1',
    code: 'midtrans',
    name: 'Midtrans',
    isActive: true,
    vendorAccountsCount: 2,
    vendorChannelsCount: 5,
  };

  const inactiveVendor: Vendor = {
    id: 'vendor-uuid-2',
    code: 'xendit',
    name: 'Xendit',
    isActive: false,
    vendorAccountsCount: 1,
    vendorChannelsCount: 3,
  };

  function setup(): void {
    vendorApiMock = {
      getVendors: vi.fn().mockReturnValue(
        of({
          data: [activeVendor, inactiveVendor],
          current_page: 1,
          per_page: 15,
          last_page: 1,
          total: 2,
        })
      ),
    };

    dialogMock = {
      open: vi.fn().mockReturnValue({
        afterClosed: () => of(true),
      }),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: VendorsService, useValue: vendorApiMock },
        { provide: MatDialog, useValue: dialogMock },
      ],
    });

    component = TestBed.runInInjectionContext(() => new VendorsTabComponent());
    component.ngOnInit();
  }

  beforeEach(() => {
    TestBed.resetTestingModule();
  });

  it('loads vendors on init in read-only mode', () => {
    setup();
    expect(vendorApiMock.getVendors).toHaveBeenCalledTimes(1);
    expect(
      (component as unknown as { rows: () => Vendor[] }).rows().length
    ).toBe(2);
  });
});
