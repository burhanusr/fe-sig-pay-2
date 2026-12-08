import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { VendorsService } from '../../vendors.service';
import { PaymentChannel, PaymentMethod } from '../../vendors.types';
import { PaymentChannelsTabComponent } from './payment-channels-tab.component';

describe('PaymentChannelsTabComponent', () => {
  let vendorApiMock: {
    getPaymentMethods: ReturnType<typeof vi.fn>;
    getPaymentChannels: ReturnType<typeof vi.fn>;
  };

  const sampleMethods: PaymentMethod[] = [
    {
      id: 'method-uuid-1',
      code: 'VA',
      name: 'Virtual Account',
      sortOrder: 10,
      isActive: true,
    },
  ];

  const sampleChannels: PaymentChannel[] = [
    {
      id: 'channel-uuid-11',
      paymentMethodId: 'method-uuid-1',
      paymentMethod: {
        id: 'method-uuid-1',
        code: 'VA',
        name: 'Virtual Account',
        sortOrder: 10,
        isActive: true,
      },
      code: 'BCA_VA',
      name: 'BCA Virtual Account',
      sortOrder: 1,
      isActive: true,
    },
  ];

  function setup(): PaymentChannelsTabComponent {
    vendorApiMock = {
      getPaymentMethods: vi.fn().mockReturnValue(
        of({
          data: sampleMethods,
          current_page: 1,
          per_page: 100,
          last_page: 1,
          total: 1,
        })
      ),
      getPaymentChannels: vi.fn().mockReturnValue(
        of({
          data: sampleChannels,
          current_page: 1,
          per_page: 15,
          last_page: 1,
          total: 1,
        })
      ),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: VendorsService, useValue: vendorApiMock }],
    });

    const component = TestBed.runInInjectionContext(
      () => new PaymentChannelsTabComponent()
    );
    component.ngOnInit();
    return component;
  }

  beforeEach(() => {
    TestBed.resetTestingModule();
  });

  it('loads payment methods and payment channels on init in read-only mode', () => {
    const component = setup();
    expect(vendorApiMock.getPaymentMethods).toHaveBeenCalledTimes(1);
    expect(vendorApiMock.getPaymentChannels).toHaveBeenCalledTimes(1);
    expect(
      (component as unknown as { rows: () => PaymentChannel[] }).rows().length
    ).toBe(1);
  });
});
