import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { VendorChannelGroup, VendorsComponent } from './vendors.component';
import { VendorsService } from './vendors.service';
import { Vendor, VendorAccount, VendorChannel } from './vendors.types';

const MOCK_VENDORS: Vendor[] = [
  {
    id: 'v-1',
    code: 'e2pay',
    name: 'E2Pay',
    isActive: true,
    vendorAccountsCount: 1,
    vendorChannelsCount: 2,
    createdAt: '2026-04-01T00:00:00Z',
  },
  {
    id: 'v-2',
    code: 'simulator',
    name: 'SIG Pay Simulator',
    isActive: true,
    vendorAccountsCount: 1,
    vendorChannelsCount: 1,
    createdAt: '2026-04-01T00:00:00Z',
  },
];

const MOCK_ACCOUNTS: VendorAccount[] = [
  {
    id: 'va-1',
    vendorId: 'v-1',
    code: 'e2pay',
    name: 'E2Pay',
    environments: ['sandbox', 'production'],
    createdAt: '2026-04-02T00:00:00Z',
  },
  {
    id: 'va-2',
    vendorId: 'v-2',
    code: 'simulator',
    name: 'SIG Pay Simulator Default',
    environments: ['sandbox'],
    createdAt: '2026-04-02T00:00:00Z',
  },
];

const MOCK_CHANNELS_E2PAY: VendorChannel[] = [
  {
    id: 'vc-1',
    vendorId: 'v-1',
    paymentChannelId: 'pc-1',
    vendorChannelCode: 'E2PAY_BCA_VA',
    minAmount: 10000,
    maxAmount: 50000000,
    defaultExpiryMinutes: 1440,
    supportsCancel: true,
    isActive: true,
    paymentChannel: {
      id: 'pc-1',
      paymentMethodId: 'pm-1',
      code: 'VA_BCA',
      name: 'BCA Virtual Account',
      sortOrder: 1,
      isActive: true,
      paymentMethod: {
        id: 'pm-1',
        code: 'VA',
        name: 'Virtual Account',
        sortOrder: 1,
        isActive: true,
      },
    },
  },
  {
    id: 'vc-2',
    vendorId: 'v-1',
    paymentChannelId: 'pc-2',
    vendorChannelCode: 'credit',
    minAmount: 10000,
    maxAmount: null,
    defaultExpiryMinutes: 60,
    supportsCancel: false,
    isActive: false,
    paymentChannel: {
      id: 'pc-2',
      paymentMethodId: 'pm-5',
      code: 'CREDIT_CARD',
      name: 'Credit Card',
      sortOrder: 1,
      isActive: true,
      paymentMethod: {
        id: 'pm-5',
        code: 'CARD',
        name: 'Credit / Debit Card',
        sortOrder: 5,
        isActive: true,
      },
    },
  },
];

describe('VendorsComponent', () => {
  let component: VendorsComponent;
  let vendorApiMock: {
    getVendors: ReturnType<typeof vi.fn>;
    getVendorAccounts: ReturnType<typeof vi.fn>;
    getVendorChannels: ReturnType<typeof vi.fn>;
  };

  function setup(): void {
    vendorApiMock = {
      getVendors: vi.fn().mockReturnValue(
        of({
          data: MOCK_VENDORS,
          current_page: 1,
          per_page: 100,
          last_page: 1,
          total: 2,
        })
      ),
      getVendorAccounts: vi.fn().mockReturnValue(
        of({
          data: MOCK_ACCOUNTS,
          current_page: 1,
          per_page: 100,
          last_page: 1,
          total: 2,
        })
      ),
      getVendorChannels: vi.fn().mockReturnValue(
        of({
          data: MOCK_CHANNELS_E2PAY,
          current_page: 1,
          per_page: 100,
          last_page: 1,
          total: 2,
        })
      ),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: VendorsService, useValue: vendorApiMock }],
    });

    component = TestBed.runInInjectionContext(() => new VendorsComponent());
    component.ngOnInit();
  }

  beforeEach(() => {
    TestBed.resetTestingModule();
  });

  it('loads vendors and accounts on init and auto-selects the first account with its grouped channels', () => {
    setup();
    const internal = component as unknown as {
      selectedVendorId: () => string | null;
      selectedAccountId: () => string | null;
      groupedChannels: () => VendorChannelGroup[];
      activeChannelsCount: () => number;
    };

    expect(vendorApiMock.getVendors).toHaveBeenCalledTimes(1);
    expect(vendorApiMock.getVendorAccounts).toHaveBeenCalledTimes(1);
    expect(vendorApiMock.getVendorChannels).toHaveBeenCalledWith({
      vendorId: 'v-1',
      perPage: 100,
      sortField: 'vendorChannelCode',
      sortDirection: 'asc',
    });

    expect(internal.selectedVendorId()).toBe('v-1');
    expect(internal.selectedAccountId()).toBe('va-1');
    expect(internal.activeChannelsCount()).toBe(1);
    expect(internal.groupedChannels().map((g) => g.methodCode)).toEqual([
      'VA',
      'CARD',
    ]);
  });

  it('switches the persistent channels inspector when selecting another vendor account', () => {
    setup();
    const internal = component as unknown as {
      selectAccount: (v: Vendor, a: VendorAccount) => void;
      selectedVendorId: () => string | null;
      selectedAccountId: () => string | null;
    };

    internal.selectAccount(MOCK_VENDORS[1], MOCK_ACCOUNTS[1]);

    expect(internal.selectedVendorId()).toBe('v-2');
    expect(internal.selectedAccountId()).toBe('va-2');
    expect(vendorApiMock.getVendorChannels).toHaveBeenCalledWith({
      vendorId: 'v-2',
      perPage: 100,
      sortField: 'vendorChannelCode',
      sortDirection: 'asc',
    });
  });

  it('filters channels by status and search query in the inspector', () => {
    setup();
    const internal = component as unknown as {
      setChannelStatusFilter: (status: 'all' | 'active' | 'inactive') => void;
      channelSearch: { set: (val: string) => void };
      groupedChannels: () => VendorChannelGroup[];
    };

    internal.setChannelStatusFilter('active');
    expect(internal.groupedChannels().map((g) => g.methodCode)).toEqual(['VA']);

    internal.setChannelStatusFilter('inactive');
    expect(internal.groupedChannels().map((g) => g.methodCode)).toEqual([
      'CARD',
    ]);

    internal.setChannelStatusFilter('all');
    internal.channelSearch.set('bca');
    expect(internal.groupedChannels()).toHaveLength(1);
    expect(internal.groupedChannels()[0].channels[0].vendorChannelCode).toBe(
      'E2PAY_BCA_VA'
    );
  });
});
