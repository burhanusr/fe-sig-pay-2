import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { VendorsService } from '../../vendors.service';
import { PaymentMethod } from '../../vendors.types';
import { PaymentMethodsTabComponent } from './payment-methods-tab.component';

describe('PaymentMethodsTabComponent', () => {
  let vendorApiMock: {
    getPaymentMethods: ReturnType<typeof vi.fn>;
  };

  const sampleMethods: PaymentMethod[] = [
    {
      id: 'method-uuid-1',
      code: 'VA',
      name: 'Virtual Account',
      sortOrder: 10,
      isActive: true,
      paymentChannelsCount: 6,
    },
    {
      id: 'method-uuid-2',
      code: 'EWALLET',
      name: 'E-Wallet',
      sortOrder: 20,
      isActive: false,
      paymentChannelsCount: 4,
    },
  ];

  function setup(): PaymentMethodsTabComponent {
    vendorApiMock = {
      getPaymentMethods: vi.fn().mockReturnValue(
        of({
          data: sampleMethods,
          current_page: 1,
          per_page: 15,
          last_page: 1,
          total: 2,
        })
      ),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: VendorsService, useValue: vendorApiMock }],
    });

    const component = TestBed.runInInjectionContext(
      () => new PaymentMethodsTabComponent()
    );
    component.ngOnInit();
    return component;
  }

  beforeEach(() => {
    TestBed.resetTestingModule();
  });

  it('loads payment methods on init in read-only mode', () => {
    const component = setup();
    expect(vendorApiMock.getPaymentMethods).toHaveBeenCalledTimes(1);
    expect(
      (component as unknown as { rows: () => PaymentMethod[] }).rows().length
    ).toBe(2);
  });
});
