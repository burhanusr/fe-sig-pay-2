import { inject, Injectable } from '@angular/core';
import { ApiService, PaginatedResponse } from 'app/core/api';
import { environment } from 'environments/environment';
import { Observable } from 'rxjs';
import {
  PaymentChannel,
  PaymentChannelQueryParams,
  PaymentMethod,
  PaymentMethodQueryParams,
  Vendor,
  VendorAccount,
  VendorAccountQueryParams,
  VendorChannel,
  VendorChannelQueryParams,
  VendorQueryParams,
} from './vendors.types';

@Injectable({ providedIn: 'root' })
export class VendorsService {
  private readonly _api = inject(ApiService);
  private readonly _vendorsUrl = `${environment.apiUrl}/admin/vendors`;
  private readonly _vendorAccountsUrl = `${environment.apiUrl}/admin/vendor-accounts`;
  private readonly _paymentMethodsUrl = `${environment.apiUrl}/admin/payment-methods`;
  private readonly _paymentChannelsUrl = `${environment.apiUrl}/admin/payment-channels`;
  private readonly _vendorChannelsUrl = `${environment.apiUrl}/admin/vendor-channels`;

  /**
   * Vendors API
   */

  getVendors(
    query: Partial<VendorQueryParams> = {}
  ): Observable<PaginatedResponse<Vendor[]>> {
    return this._api.getPaginated<Vendor[]>(this._vendorsUrl, {
      page: query.page,
      perPage: query.perPage,
      search: query.search,
      isActive: query.isActive,
      sortField: query.sortField,
      sortDirection: query.sortDirection,
    });
  }

  getVendor(id: string): Observable<Vendor> {
    return this._api.getData<Vendor>(`${this._vendorsUrl}/${id}`);
  }

  /**
   * Vendor Accounts API
   */

  getVendorAccounts(
    query: Partial<VendorAccountQueryParams> = {}
  ): Observable<PaginatedResponse<VendorAccount[]>> {
    return this._api.getPaginated<VendorAccount[]>(this._vendorAccountsUrl, {
      page: query.page,
      perPage: query.perPage,
      search: query.search,
      vendorId: query.vendorId,
      environment: query.environment,
      sortField: query.sortField,
      sortDirection: query.sortDirection,
    });
  }

  getVendorAccount(id: string): Observable<VendorAccount> {
    return this._api.getData<VendorAccount>(`${this._vendorAccountsUrl}/${id}`);
  }

  /**
   * Payment Methods API
   */

  getPaymentMethods(
    query: Partial<PaymentMethodQueryParams> = {}
  ): Observable<PaginatedResponse<PaymentMethod[]>> {
    return this._api.getPaginated<PaymentMethod[]>(this._paymentMethodsUrl, {
      page: query.page,
      perPage: query.perPage,
      search: query.search,
      isActive: query.isActive,
      sortField: query.sortField,
      sortDirection: query.sortDirection,
    });
  }

  /**
   * Payment Channels API
   */

  getPaymentChannels(
    query: Partial<PaymentChannelQueryParams> = {}
  ): Observable<PaginatedResponse<PaymentChannel[]>> {
    return this._api.getPaginated<PaymentChannel[]>(this._paymentChannelsUrl, {
      page: query.page,
      perPage: query.perPage,
      search: query.search,
      paymentMethodId: query.paymentMethodId,
      isActive: query.isActive,
      sortField: query.sortField,
      sortDirection: query.sortDirection,
    });
  }

  /**
   * Vendor Channels API
   */

  getVendorChannels(
    query: Partial<VendorChannelQueryParams> = {}
  ): Observable<PaginatedResponse<VendorChannel[]>> {
    return this._api.getPaginated<VendorChannel[]>(this._vendorChannelsUrl, {
      page: query.page,
      perPage: query.perPage,
      search: query.search,
      vendorId: query.vendorId,
      paymentChannelId: query.paymentChannelId,
      isActive: query.isActive,
      sortField: query.sortField,
      sortDirection: query.sortDirection,
    });
  }
}
