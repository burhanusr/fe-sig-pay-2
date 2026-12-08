import { FormGroup } from '@angular/forms';
import { ApiError } from 'app/core/api/api.types';
import {
  CreateTenantPayload,
  TenantVendorAccountSummary,
  UpdateTenantPayload,
} from './tenants.types';

export interface TenantFormRawValue {
  name: string;
  appId?: string;
  sandboxVendorAccountId: string | null;
  prodVendorAccountId: string | null;
  sandboxWebhookUrl: string | null;
  prodWebhookUrl: string | null;
  sandboxDefaultRedirectUrl: string | null;
  prodDefaultRedirectUrl: string | null;
}

export interface TenantVendorAccountOption {
  id: string;
  code: string;
  name: string;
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
    sandboxVendorAccountId: normalizeNullableString(raw.sandboxVendorAccountId),
    prodVendorAccountId: normalizeNullableString(raw.prodVendorAccountId),
    sandboxWebhookUrl: normalizeNullableString(raw.sandboxWebhookUrl),
    prodWebhookUrl: normalizeNullableString(raw.prodWebhookUrl),
    sandboxDefaultRedirectUrl: normalizeNullableString(
      raw.sandboxDefaultRedirectUrl
    ),
    prodDefaultRedirectUrl: normalizeNullableString(raw.prodDefaultRedirectUrl),
  };
}

export function buildTenantUpdatePayload(
  raw: TenantFormRawValue
): UpdateTenantPayload {
  return {
    name: raw.name.trim(),
    sandboxVendorAccountId: normalizeNullableString(raw.sandboxVendorAccountId),
    prodVendorAccountId: normalizeNullableString(raw.prodVendorAccountId),
    sandboxWebhookUrl: normalizeNullableString(raw.sandboxWebhookUrl),
    prodWebhookUrl: normalizeNullableString(raw.prodWebhookUrl),
    sandboxDefaultRedirectUrl: normalizeNullableString(
      raw.sandboxDefaultRedirectUrl
    ),
    prodDefaultRedirectUrl: normalizeNullableString(raw.prodDefaultRedirectUrl),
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
    },
    ...options,
  ];
}

export function applyTenantValidationErrors(
  form: FormGroup,
  error: ApiError | null | undefined
): void {
  const items = error?.validationErrors;
  if (!Array.isArray(items) || items.length === 0) {
    return;
  }

  for (const item of items) {
    const control = form.get(item.field);
    if (control) {
      control.setErrors({ serverError: item.message });
      control.markAsTouched();
    }
  }
}
