import { TestBed } from '@angular/core/testing';
import { ApiService } from 'app/core/api/api.service';
import { PaginatedResponse } from 'app/core/api/api.types';
import { environment } from 'environments/environment';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TenantsService } from './tenants.service';
import {
  CreateTenantPayload,
  Tenant,
  TenantCreated,
  TenantKeyRotated,
  UpdateTenantPayload,
} from './tenants.types';

describe('TenantsService', () => {
  let service: TenantsService;
  let apiServiceMock: {
    getPaginated: ReturnType<typeof vi.fn>;
    getData: ReturnType<typeof vi.fn>;
    postData: ReturnType<typeof vi.fn>;
    putData: ReturnType<typeof vi.fn>;
  };

  const baseUrl = `${environment.apiUrl}/admin/tenants`;

  beforeEach(() => {
    apiServiceMock = {
      getPaginated: vi.fn(),
      getData: vi.fn(),
      postData: vi.fn(),
      putData: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        TenantsService,
        { provide: ApiService, useValue: apiServiceMock },
      ],
    });

    service = TestBed.inject(TenantsService);
  });

  it('getTenants calls ApiService.getPaginated with /admin/tenants and query params', () => {
    const mockResponse = {
      data: [],
      total: 0,
      current_page: 1,
      per_page: 15,
    } as unknown as PaginatedResponse<Tenant[]>;
    apiServiceMock.getPaginated.mockReturnValue(of(mockResponse));

    const params = {
      page: 1,
      perPage: 15,
      search: 'erp',
      isActive: true,
      sortField: 'name',
      sortDirection: 'asc' as const,
    };

    service.getTenants(params).subscribe((res) => {
      expect(res).toBe(mockResponse);
    });

    expect(apiServiceMock.getPaginated).toHaveBeenCalledWith(baseUrl, params);
  });

  it('getTenant calls ApiService.getData with /admin/tenants/{id}', () => {
    const mockTenant = { id: 'tenant-uuid-1', name: 'SIG ERP' } as Tenant;
    apiServiceMock.getData.mockReturnValue(of(mockTenant));

    service.getTenant('tenant-uuid-1').subscribe((res) => {
      expect(res).toEqual(mockTenant);
    });

    expect(apiServiceMock.getData).toHaveBeenCalledWith(
      `${baseUrl}/tenant-uuid-1`
    );
  });

  it('createTenant calls ApiService.postData with /admin/tenants and payload', () => {
    const payload: CreateTenantPayload = {
      name: 'SIG ERP',
      appId: 'sig-erp',
      sandboxVendorAccountId: 'va-1',
    };
    const mockCreated = {
      id: 'tenant-uuid-1',
      ...payload,
      sandboxSecretKey: 'sk_test_123',
      prodSecretKey: 'sk_live_456',
    } as TenantCreated;
    apiServiceMock.postData.mockReturnValue(of(mockCreated));

    service.createTenant(payload).subscribe((res) => {
      expect(res).toEqual(mockCreated);
    });

    expect(apiServiceMock.postData).toHaveBeenCalledWith(baseUrl, payload);
  });

  it('updateTenant calls ApiService.putData with /admin/tenants/{id} and payload', () => {
    const payload: UpdateTenantPayload = {
      name: 'SIG ERP Updated',
      sandboxWebhookUrl: null,
    };
    const mockUpdated = {
      id: 'tenant-uuid-1',
      name: 'SIG ERP Updated',
    } as Tenant;
    apiServiceMock.putData.mockReturnValue(of(mockUpdated));

    service.updateTenant('tenant-uuid-1', payload).subscribe((res) => {
      expect(res).toEqual(mockUpdated);
    });

    expect(apiServiceMock.putData).toHaveBeenCalledWith(
      `${baseUrl}/tenant-uuid-1`,
      payload
    );
  });

  it('updateTenantStatus calls ApiService.putData with /admin/tenants/{id}/status', () => {
    const mockUpdated = { id: 'tenant-uuid-1', isActive: false } as Tenant;
    apiServiceMock.putData.mockReturnValue(of(mockUpdated));

    service.updateTenantStatus('tenant-uuid-1', false).subscribe((res) => {
      expect(res).toEqual(mockUpdated);
    });

    expect(apiServiceMock.putData).toHaveBeenCalledWith(
      `${baseUrl}/tenant-uuid-1/status`,
      { isActive: false }
    );
  });

  it('rotateTenantKeys calls ApiService.postData with /admin/tenants/{id}/rotate-keys', () => {
    const mockRotated: TenantKeyRotated = {
      id: 'tenant-uuid-1',
      appId: 'sig-erp',
      environment: 'sandbox',
      apiKey: 'pk_test_new',
      secretKey: 'sk_test_new',
      rotatedAt: '2026-12-08T07:00:00Z',
    };
    apiServiceMock.postData.mockReturnValue(of(mockRotated));

    service.rotateTenantKeys('tenant-uuid-1', 'sandbox').subscribe((res) => {
      expect(res).toEqual(mockRotated);
    });

    expect(apiServiceMock.postData).toHaveBeenCalledWith(
      `${baseUrl}/tenant-uuid-1/rotate-keys`,
      { environment: 'sandbox' }
    );
  });
});
