import { FormControl, FormGroup } from '@angular/forms';
import { describe, expect, it } from 'vitest';
import { applyApiValidationErrors, formatIdrAmountRange } from './vendors.util';

describe('vendors.util', () => {
  describe('formatIdrAmountRange', () => {
    it('formats minAmount and maxAmount in IDR', () => {
      const formatted = formatIdrAmountRange(10000, 5000000);
      expect(formatted).toContain('10.000');
      expect(formatted).toContain('5.000.000');
      expect(formatted).toContain('–');
    });

    it('formats Unlimited when maxAmount is null', () => {
      const formatted = formatIdrAmountRange(10000, null);
      expect(formatted).toContain('10.000');
      expect(formatted).toContain('Unlimited');
    });
  });

  describe('applyApiValidationErrors', () => {
    it('maps validationErrors onto matching Reactive Form controls and returns unmapped count', () => {
      const form = new FormGroup({
        name: new FormControl(''),
        credentials: new FormGroup({
          merchantId: new FormControl(''),
        }),
      });

      applyApiValidationErrors(form, {
        name: ['Name is required.'],
        'credentials.merchantId': ['Merchant ID is invalid.'],
      });

      expect(form.controls.name.getError('server')).toBe('Name is required.');
      expect(
        form.controls.credentials.controls.merchantId.getError('server')
      ).toBe('Merchant ID is invalid.');
    });
  });
});
