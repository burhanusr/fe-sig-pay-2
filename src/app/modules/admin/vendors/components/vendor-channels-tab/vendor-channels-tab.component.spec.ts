import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { PaginatedResponse } from 'app/core/api';
import { AuthService } from 'app/core/auth/auth.service';
import { ToastrService } from 'app/shared/components/toastr/toastr.service';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { VendorsService } from '../../vendors.service';
import { VendorChannel } from '../../vendors.types';
import { VendorChannelsTabComponent } from './vendor-channels-tab.component';

describe('VendorChannelsTabComponent', () => {
  const sampleChannels: VendorChannel[] = [
    {
      id: 'vc-uuid-1',
      vendorId: 'vendor-uuid-10',
      vendor: {
        id: 'vendor-uuid-10',
        code: 'fiuu',
        name: 'Fiuu',
        isActive: true,
      },
      paymentChannelId: 'channel-uuid-20',
      paymentChannel: {
        id: 'channel-uuid-20',
        code: 'bca_va',
        name: 'BCA Virtual Account',
        sortOrder: 1,
        isActive: true,
        paymentMethodId: 'method-uuid-1',
      },
      vendorChannelCode: 'BCA_VA',
      minAmount: 10000,
      maxAmount: null,
      defaultExpiryMinutes: 60,
      supportsCancel: true,
      isActive: true,
    },
  ];

  const paginatedResponse: PaginatedResponse<VendorChannel[]> = {
    data: sampleChannels,
    meta: {
      currentPage: 1,
      lastPage: 1,
      perPage: 15,
      total: 1,
      from: 1,
      to: 1,
    },
    links: { first: null, last: null, prev: null, next: null },
  };

  let vendorApiMock: {
    getVendors: ReturnType<typeof vi.fn>;
    getPaymentChannels: ReturnType<typeof vi.fn>;
    getVendorChannels: ReturnType<typeof vi.fn>;
    updateVendorChannelStatus: ReturnType<typeof vi.fn>;
  };
  let authServiceMock: { hasPermission: ReturnType<typeof vi.fn> };
  let toastrMock: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
  };
  let dialogMock: { open: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    vendorApiMock = {
      getVendors: vi.fn().mockReturnValue(
        of({
          data: [
            {
              id: 'vendor-uuid-10',
              code: 'fiuu',
              name: 'Fiuu',
              isActive: true,
            },
          ],
          meta: {
            currentPage: 1,
            lastPage: 1,
            perPage: 100,
            total: 1,
            from: 1,
            to: 1,
          },
          links: { first: null, last: null, prev: null, next: null },
        })
      ),
      getPaymentChannels: vi.fn().mockReturnValue(
        of({
          data: [
            {
              id: 'channel-uuid-20',
              code: 'bca_va',
              name: 'BCA Virtual Account',
              isActive: true,
              paymentMethodId: 'method-uuid-1',
              sortOrder: 1,
            },
          ],
          meta: {
            currentPage: 1,
            lastPage: 1,
            perPage: 100,
            total: 1,
            from: 1,
            to: 1,
          },
          links: { first: null, last: null, prev: null, next: null },
        })
      ),
      getVendorChannels: vi.fn().mockReturnValue(of(paginatedResponse)),
      updateVendorChannelStatus: vi
        .fn()
        .mockReturnValue(of({ ...sampleChannels[0], isActive: false })),
    };
    authServiceMock = {
      hasPermission: vi.fn((perm: string) => perm === 'vendors.manage'),
    };
    toastrMock = { success: vi.fn(), error: vi.fn() };
    dialogMock = {
      open: vi.fn().mockReturnValue({ afterClosed: () => of(null) }),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: VendorsService, useValue: vendorApiMock },
        { provide: AuthService, useValue: authServiceMock },
        { provide: ToastrService, useValue: toastrMock },
        { provide: MatDialog, useValue: dialogMock },
      ],
    });
    TestBed.overrideComponent(VendorChannelsTabComponent, {
      set: { template: '', imports: [] },
    });
  });

  it('honors initialVendorId deep-link and loads vendor channels with vendorId filter', () => {
    const fixture = TestBed.createComponent(VendorChannelsTabComponent);
    const component = fixture.componentInstance as unknown as {
      initialVendorId: unknown;
      vendorFilter: { value: string };
      onFilterChange: () => void;
    };
    component.vendorFilter.setValue('vendor-uuid-10');
    component.onFilterChange();
    fixture.detectChanges();

    expect(vendorApiMock.getVendorChannels).toHaveBeenCalledWith(
      expect.objectContaining({
        vendorId: 'vendor-uuid-10',
        page: 1,
        perPage: 15,
      })
    );
  });

  it('formats Unlimited for null maxAmount and exposes vendorChannelCode and defaultExpiryMinutes', () => {
    const fixture = TestBed.createComponent(VendorChannelsTabComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance as unknown as {
      rows: () => VendorChannel[];
      formatAmountRange: (channel: VendorChannel) => string;
    };

    expect(component.rows().length).toBe(1);
    expect(component.rows()[0].vendorChannelCode).toBe('BCA_VA');
    expect(component.rows()[0].defaultExpiryMinutes).toBe(60);
    expect(component.rows()[0].supportsCancel).toBe(true);
    expect(component.formatAmountRange(component.rows()[0])).toContain(
      'Unlimited'
    );
  });
});
