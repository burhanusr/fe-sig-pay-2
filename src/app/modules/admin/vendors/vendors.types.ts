import { QueryParams } from 'app/core/api/api.types';

export type VendorEnvironment = 'sandbox' | 'production';

export type VendorTabKey =
  | 'vendors'
  | 'accounts'
  | 'methods'
  | 'channels'
  | 'vendor-channels';

export interface Vendor {
  id: string;
  code: string;
  name: string;
  isActive: boolean;
  vendorAccountsCount?: number;
  vendorChannelsCount?: number;
  vendorChannels?: VendorChannel[];
  createdAt?: string;
  updatedAt?: string;
}

export interface VendorAccount {
  id: string;
  vendorId: string;
  vendor?: Vendor;
  code: string;
  name: string;
  environment: VendorEnvironment;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaymentMethod {
  id: string;
  code: string;
  name: string;
  sortOrder: number;
  isActive: boolean;
  paymentChannelsCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaymentChannel {
  id: string;
  paymentMethodId: string;
  paymentMethod?: PaymentMethod;
  code: string;
  name: string;
  sortOrder: number;
  isActive: boolean;
  vendorChannels?: VendorChannel[];
  createdAt?: string;
  updatedAt?: string;
}

export interface VendorChannel {
  id: string;
  vendorId: string;
  vendor?: Vendor;
  paymentChannelId: string;
  paymentChannel?: PaymentChannel;
  vendorChannelCode: string;
  minAmount: number;
  maxAmount: number | null;
  defaultExpiryMinutes: number;
  supportsCancel: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface VendorFilterState {
  isActive?: boolean;
}
export type VendorQueryParams = QueryParams<VendorFilterState>;

export interface VendorAccountFilterState {
  vendorId?: string;
  environment?: VendorEnvironment;
}
export type VendorAccountQueryParams = QueryParams<VendorAccountFilterState>;

export interface PaymentMethodFilterState {
  isActive?: boolean;
}
export type PaymentMethodQueryParams = QueryParams<PaymentMethodFilterState>;

export interface PaymentChannelFilterState {
  paymentMethodId?: string;
  isActive?: boolean;
}
export type PaymentChannelQueryParams = QueryParams<PaymentChannelFilterState>;

export interface VendorChannelFilterState {
  vendorId?: string;
  paymentChannelId?: string;
  isActive?: boolean;
}
export type VendorChannelQueryParams = QueryParams<VendorChannelFilterState>;
