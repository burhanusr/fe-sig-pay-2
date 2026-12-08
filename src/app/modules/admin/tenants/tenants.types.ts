import { QueryParams } from 'app/core/api/api.types';

export type TenantEnvironment = 'sandbox' | 'production';

export interface TenantVendorSummary {
  id: string;
  code: string;
  name: string;
}

export interface TenantVendorAccountSummary {
  id: string;
  code: string;
  name: string;
  environment: TenantEnvironment;
  isActive: boolean;
  vendor?: TenantVendorSummary;
}

export interface Tenant {
  id: string;
  name: string;
  appId: string;
  sandboxApiKey: string;
  prodApiKey: string;
  sandboxVendorAccountId: string | null;
  prodVendorAccountId: string | null;
  sandboxVendorAccount?: TenantVendorAccountSummary | null;
  prodVendorAccount?: TenantVendorAccountSummary | null;
  sandboxWebhookUrl: string | null;
  prodWebhookUrl: string | null;
  sandboxDefaultRedirectUrl: string | null;
  prodDefaultRedirectUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TenantCreated extends Tenant {
  sandboxSecretKey: string;
  prodSecretKey: string;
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
  sandboxVendorAccountId?: string | null;
  prodVendorAccountId?: string | null;
  sandboxWebhookUrl?: string | null;
  prodWebhookUrl?: string | null;
  sandboxDefaultRedirectUrl?: string | null;
  prodDefaultRedirectUrl?: string | null;
}

export interface UpdateTenantPayload {
  name?: string;
  sandboxVendorAccountId?: string | null;
  prodVendorAccountId?: string | null;
  sandboxWebhookUrl?: string | null;
  prodWebhookUrl?: string | null;
  sandboxDefaultRedirectUrl?: string | null;
  prodDefaultRedirectUrl?: string | null;
}

export interface UpdateTenantStatusPayload {
  isActive: boolean;
}

export interface RotateTenantKeysPayload {
  environment: TenantEnvironment;
}

export interface TenantFilterState {
  isActive?: boolean;
}

export type TenantQueryParams = QueryParams<TenantFilterState>;
