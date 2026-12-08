import { TestBed } from '@angular/core/testing';
import { ApiService } from 'app/core/api';
import { environment } from 'environments/environment';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { VendorsService } from './vendors.service';

describe('VendorsService', () => {
  const baseUrl = `${environment.apiUrl}/admin`;
  let service: VendorsService;
  let apiServiceMock: {
    getPaginated: ReturnType<typeof vi.fn>;
    getData: ReturnType<typeof vi.fn>;
    postData: ReturnType<typeof vi.fn>;
    putData: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    apiServiceMock = {
      getPaginated: vi.fn().mockReturnValue(of({ data: [], total: 0 })),
      getData: vi.fn().mockReturnValue(of({})),
      postData: vi.fn().mockReturnValue(of({})),
      putData: vi.fn().mockReturnValue(of({})),
    };

    TestBed.configureTestingModule({
      providers: [
        VendorsService,
        { provide: ApiService, useValue: apiServiceMock },
      ],
    });

    service = TestBed.inject(VendorsService);
  });

  it('calls GET /v1/admin/vendors with perPage and filters', () => {
    service
      .getVendors({
        page: 2,
        perPage: 25,
        search: 'fiuu',
        isActive: true,
        sortField: 'name',
        sortDirection: 'asc',
      })
      .subscribe();

    expect(apiServiceMock.getPaginated).toHaveBeenCalledWith(
      `${baseUrl}/vendors`,
      {
        page: 2,
        perPage: 25,
        search: 'fiuu',
        isActive: true,
        sortField: 'name',
        sortDirection: 'asc',
      }
    );
  });

  it('calls GET /v1/admin/vendors/{id}', () => {
    service.getVendor('vendor-uuid-7').subscribe();
    expect(apiServiceMock.getData).toHaveBeenCalledWith(
      `${baseUrl}/vendors/vendor-uuid-7`
    );
  });

  it('calls GET /v1/admin/vendor-accounts with vendorId and environment', () => {
    service
      .getVendorAccounts({
        vendorId: 'vendor-uuid-2',
        environment: 'sandbox',
        perPage: 15,
      })
      .subscribe();

    expect(apiServiceMock.getPaginated).toHaveBeenCalledWith(
      `${baseUrl}/vendor-accounts`,
      {
        page: undefined,
        perPage: 15,
        search: undefined,
        vendorId: 'vendor-uuid-2',
        environment: 'sandbox',
        sortField: undefined,
        sortDirection: undefined,
      }
    );
  });

  it('calls GET /v1/admin/vendor-accounts/{id}', () => {
    service.getVendorAccount('account-uuid-12').subscribe();
    expect(apiServiceMock.getData).toHaveBeenCalledWith(
      `${baseUrl}/vendor-accounts/account-uuid-12`
    );
  });

  it('calls GET /v1/admin/payment-methods', () => {
    service.getPaymentMethods({ perPage: 20, isActive: true }).subscribe();
    expect(apiServiceMock.getPaginated).toHaveBeenCalledWith(
      `${baseUrl}/payment-methods`,
      {
        page: undefined,
        perPage: 20,
        search: undefined,
        isActive: true,
        sortField: undefined,
        sortDirection: undefined,
      }
    );
  });

  it('calls GET /v1/admin/payment-channels with paymentMethodId', () => {
    service
      .getPaymentChannels({ paymentMethodId: 'method-uuid-3', perPage: 10 })
      .subscribe();
    expect(apiServiceMock.getPaginated).toHaveBeenCalledWith(
      `${baseUrl}/payment-channels`,
      {
        page: undefined,
        perPage: 10,
        search: undefined,
        paymentMethodId: 'method-uuid-3',
        isActive: undefined,
        sortField: undefined,
        sortDirection: undefined,
      }
    );
  });

  it('calls GET /v1/admin/vendor-channels with vendorId and paymentChannelId', () => {
    service
      .getVendorChannels({
        vendorId: 'vendor-uuid-2',
        paymentChannelId: 'channel-uuid-9',
        perPage: 15,
      })
      .subscribe();
    expect(apiServiceMock.getPaginated).toHaveBeenCalledWith(
      `${baseUrl}/vendor-channels`,
      {
        page: undefined,
        perPage: 15,
        search: undefined,
        vendorId: 'vendor-uuid-2',
        paymentChannelId: 'channel-uuid-9',
        isActive: undefined,
        sortField: undefined,
        sortDirection: undefined,
      }
    );
  });
});
