import { Injectable, inject } from '@angular/core';
import { ApiService } from 'app/core/api/api.service';
import { PaginatedResponse } from 'app/core/api/api.types';
import { environment } from 'environments/environment';
import { Observable } from 'rxjs';
import {
  CreateTenantPayload,
  Tenant,
  TenantCreated,
  TenantEnvironment,
  TenantKeyRotated,
  TenantQueryParams,
  UpdateTenantPayload,
} from './tenants.types';

@Injectable({ providedIn: 'root' })
export class TenantsService {
  private readonly _api = inject(ApiService);
  private readonly _tenantsUrl = `${environment.apiUrl}/admin/tenants`;

  // =========================================================================
  // Tenants
  // =========================================================================

  getTenants(
    params?: TenantQueryParams
  ): Observable<PaginatedResponse<Tenant[]>> {
    return this._api.getPaginated<Tenant[]>(this._tenantsUrl, params);
  }

  getTenant(id: string): Observable<Tenant> {
    return this._api.getData<Tenant>(`${this._tenantsUrl}/${id}`);
  }

  createTenant(payload: CreateTenantPayload): Observable<TenantCreated> {
    return this._api.postData<TenantCreated>(this._tenantsUrl, payload);
  }

  updateTenant(id: string, payload: UpdateTenantPayload): Observable<Tenant> {
    return this._api.putData<Tenant>(`${this._tenantsUrl}/${id}`, payload);
  }

  updateTenantStatus(id: string, isActive: boolean): Observable<Tenant> {
    return this._api.putData<Tenant>(`${this._tenantsUrl}/${id}/status`, {
      isActive,
    });
  }

  rotateTenantKeys(
    id: string,
    environmentName: TenantEnvironment
  ): Observable<TenantKeyRotated> {
    return this._api.postData<TenantKeyRotated>(
      `${this._tenantsUrl}/${id}/rotate-keys`,
      { environment: environmentName }
    );
  }
}
