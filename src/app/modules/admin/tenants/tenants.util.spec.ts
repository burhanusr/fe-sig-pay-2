import { FormControl, FormGroup } from '@angular/forms';
import { ApiError } from 'app/core/api/api.types';
import { describe, expect, it } from 'vitest';
import { TenantVendorAccountSummary } from './tenants.types';
import {
  applyTenantValidationErrors,
  buildTenantCreatePayload,
  buildTenantUpdatePayload,
  mergeBoundVendorAccountOption,
  TenantVendorAccountOption,
} from './tenants.util';

describe('tenants.util', () => {
  it('buildTenantCreatePayload trims values and converts blank nullable fields to null', () => {
    const payload = buildTenantCreatePayload({
      name: '  SIG ERP  ',
      appId: '  sig-erp  ',
      sandboxVendorAccountId: '',
      prodVendorAccountId: 'va-prod-1',
      sandboxWebhookUrl: '   ',
      prodWebhookUrl: 'https://erp.sig.id/webhook',
      sandboxDefaultRedirectUrl: '',
      prodDefaultRedirectUrl: '  https://erp.sig.id/return  ',
    });

    expect(payload).toEqual({
      name: 'SIG ERP',
      appId: 'sig-erp',
      sandboxVendorAccountId: null,
      prodVendorAccountId: 'va-prod-1',
      sandboxWebhookUrl: null,
      prodWebhookUrl: 'https://erp.sig.id/webhook',
      sandboxDefaultRedirectUrl: null,
      prodDefaultRedirectUrl: 'https://erp.sig.id/return',
    });
  });

  it('buildTenantUpdatePayload omits appId and isActive and sends explicit null for cleared fields', () => {
    const payload = buildTenantUpdatePayload({
      name: '  SIG ERP v2 ',
      appId: 'sig-erp',
      sandboxVendorAccountId: '',
      prodVendorAccountId: null,
      sandboxWebhookUrl: '',
      prodWebhookUrl: 'https://erp.sig.id/webhook-v2',
      sandboxDefaultRedirectUrl: null,
      prodDefaultRedirectUrl: '',
    });

    expect(payload).toEqual({
      name: 'SIG ERP v2',
      sandboxVendorAccountId: null,
      prodVendorAccountId: null,
      sandboxWebhookUrl: null,
      prodWebhookUrl: 'https://erp.sig.id/webhook-v2',
      sandboxDefaultRedirectUrl: null,
      prodDefaultRedirectUrl: null,
    });
    expect('appId' in payload).toBe(false);
    expect('isActive' in payload).toBe(false);
  });

  it('mergeBoundVendorAccountOption preserves an inactive bound VendorAccount not in active options', () => {
    const activeOptions: TenantVendorAccountOption[] = [
      {
        id: 'va-active-1',
        code: 'MIDTRANS_SBX_1',
        name: 'Midtrans Sandbox 1',
        isActive: true,
      },
    ];
    const inactiveBound: TenantVendorAccountSummary = {
      id: 'va-inactive-9',
      code: 'XENDIT_SBX_OLD',
      name: 'Xendit Sandbox Old',
      environment: 'sandbox',
      isActive: false,
    };

    const merged = mergeBoundVendorAccountOption(activeOptions, inactiveBound);

    expect(merged).toHaveLength(2);
    expect(merged[0]).toEqual({
      id: 'va-inactive-9',
      code: 'XENDIT_SBX_OLD',
      name: 'Xendit Sandbox Old',
    });
  });

  it('mergeBoundVendorAccountOption does not duplicate an already-present option', () => {
    const activeOptions: TenantVendorAccountOption[] = [
      {
        id: 'va-active-1',
        code: 'MIDTRANS_SBX_1',
        name: 'Midtrans Sandbox 1',
        isActive: true,
      },
    ];
    const activeBound: TenantVendorAccountSummary = {
      id: 'va-active-1',
      code: 'MIDTRANS_SBX_1',
      name: 'Midtrans Sandbox 1',
      environment: 'sandbox',
      isActive: true,
    };

    const merged = mergeBoundVendorAccountOption(activeOptions, activeBound);
    expect(merged).toHaveLength(1);
  });

  it('applyTenantValidationErrors sets serverError on matching Reactive Form controls', () => {
    const form = new FormGroup({
      name: new FormControl(''),
      appId: new FormControl('sig-erp'),
      sandboxWebhookUrl: new FormControl(''),
    });

    const apiError: ApiError = {
      message: 'Validation failed',
      validationErrors: [
        { field: 'appId', message: 'The appId has already been taken.' },
        { field: 'sandboxWebhookUrl', message: 'Must be a valid HTTPS URL.' },
        { field: 'unknownField', message: 'Ignored' },
      ],
    };

    applyTenantValidationErrors(form, apiError);

    expect(form.controls.appId.getError('serverError')).toBe(
      'The appId has already been taken.'
    );
    expect(form.controls.appId.touched).toBe(true);
    expect(form.controls.sandboxWebhookUrl.getError('serverError')).toBe(
      'Must be a valid HTTPS URL.'
    );
    expect(form.controls.name.errors).toBeNull();
  });
});
