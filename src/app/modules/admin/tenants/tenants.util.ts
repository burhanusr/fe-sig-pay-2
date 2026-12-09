import { FormGroup } from '@angular/forms';
import { ApiError } from 'app/core/api/api.types';
import {
  CreateTenantPayload,
  TenantEnvironment,
  TenantVendorAccountSummary,
  UpdateTenantPayload,
} from './tenants.types';

export interface TenantFormRawValue {
  name: string;
  appId?: string;
  environment?: TenantEnvironment;
  vendorAccountId: string | null;
  webhookUrl: string | null;
  defaultRedirectUrl: string | null;
}

export interface TenantVendorAccountOption {
  id: string;
  code: string;
  name: string;
  environments?: TenantEnvironment[];
}

function normalizeNullableString(
  value: string | null | undefined
): string | null {
  if (value === null || value === undefined) {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function buildTenantCreatePayload(
  raw: TenantFormRawValue
): CreateTenantPayload {
  return {
    name: raw.name.trim(),
    appId: (raw.appId ?? '').trim(),
    environment: raw.environment ?? 'sandbox',
    vendorAccountId: (raw.vendorAccountId ?? '').trim(),
    webhookUrl: normalizeNullableString(raw.webhookUrl),
    defaultRedirectUrl: normalizeNullableString(raw.defaultRedirectUrl),
  };
}

export function buildTenantUpdatePayload(
  raw: TenantFormRawValue
): UpdateTenantPayload {
  return {
    name: raw.name.trim(),
    vendorAccountId: (raw.vendorAccountId ?? '').trim(),
    webhookUrl: normalizeNullableString(raw.webhookUrl),
    defaultRedirectUrl: normalizeNullableString(raw.defaultRedirectUrl),
  };
}

export function mergeBoundVendorAccountOption(
  options: TenantVendorAccountOption[],
  boundAccount: TenantVendorAccountSummary | null | undefined
): TenantVendorAccountOption[] {
  if (!boundAccount) {
    return options;
  }

  const exists = options.some((opt) => opt.id === boundAccount.id);
  if (exists) {
    return options;
  }

  return [
    {
      id: boundAccount.id,
      code: boundAccount.code,
      name: boundAccount.name,
      environments: boundAccount.environments,
    },
    ...options,
  ];
}

export function applyTenantValidationErrors(
  form: FormGroup,
  error: ApiError | null | undefined
): void {
  const items = error?.validationErrors;
  if (Array.isArray(items) && items.length > 0) {
    for (const item of items) {
      const control = form.get(item.field);
      if (control) {
        control.setErrors({ serverError: item.message });
        control.markAsTouched();
      }
    }
    return;
  }

  if (error?.errorCode === 'VENDOR_ACCOUNT_ENVIRONMENT_NOT_CONFIGURED') {
    const message =
      error.message || 'Vendor account is not configured for this environment.';
    const control = form.get('vendorAccountId');
    if (control) {
      control.setErrors({ serverError: message });
      control.markAsTouched();
    }
  }
}
