import { QueryParams } from 'app/core/api/api.types';

export type TenantEnvironment = 'sandbox' | 'production';

export interface TenantVendorSummary {
  id: string;
  code: string;
  name: string;
}

export interface TenantVendorAccountSummary {
  id: string;
  vendorId?: string;
  code: string;
  name: string;
  environments: TenantEnvironment[];
  vendor?: TenantVendorSummary;
}

export interface Tenant {
  id: string;
  name: string;
  appId: string;
  environment: TenantEnvironment;
  apiKey: string;
  vendorAccountId: string;
  vendorAccount?: TenantVendorAccountSummary | null;
  webhookUrl: string | null;
  defaultRedirectUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TenantCreated extends Tenant {
  secretKey: string;
}

export interface TenantKeyRotated {
  id: string;
  appId: string;
  environment: TenantEnvironment;
  apiKey: string;
  secretKey: string;
  rotatedAt: string;
}

export interface CreateTenantPayload {
  name: string;
  appId: string;
  environment: TenantEnvironment;
  vendorAccountId: string;
  webhookUrl?: string | null;
  defaultRedirectUrl?: string | null;
}

export interface UpdateTenantPayload {
  name?: string;
  vendorAccountId?: string;
  webhookUrl?: string | null;
  defaultRedirectUrl?: string | null;
}

export interface UpdateTenantStatusPayload {
  isActive: boolean;
}

export interface TenantFilterState {
  environment?: TenantEnvironment;
  isActive?: boolean;
}

export type TenantQueryParams = QueryParams<TenantFilterState>;
