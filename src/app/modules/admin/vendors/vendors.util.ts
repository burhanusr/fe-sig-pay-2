import { AbstractControl, FormGroup } from '@angular/forms';

const _idrFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

export function formatIdrAmountRange(
  minAmount: number,
  maxAmount: number | null | undefined
): string {
  const minText = _idrFormatter.format(minAmount);
  const maxText =
    maxAmount === null || maxAmount === undefined
      ? 'Unlimited'
      : _idrFormatter.format(maxAmount);

  return `${minText} – ${maxText}`;
}

export function applyApiValidationErrors(
  form: FormGroup,
  validationErrors?: Record<string, string[]> | null
): void {
  if (!validationErrors) {
    return;
  }

  for (const [field, messages] of Object.entries(validationErrors)) {
    const message = messages?.[0];
    if (!message) {
      continue;
    }

    const control = _resolveControl(form, field);
    if (control) {
      control.setErrors({ ...(control.errors ?? {}), server: message });
      control.markAsTouched();
    }
  }
}

function _resolveControl(
  form: FormGroup,
  field: string
): AbstractControl | null {
  return form.get(field) ?? form.get(field.replace(/^credentials\./, ''));
}
