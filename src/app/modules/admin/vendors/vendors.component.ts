import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, Router } from '@angular/router';
import { PageHeaderComponent } from 'app/shared/components/page-header/page-header.component';
import { PaymentChannelsTabComponent } from './components/payment-channels-tab/payment-channels-tab.component';
import {
  PaymentMethodDrillDownEvent,
  PaymentMethodsTabComponent,
} from './components/payment-methods-tab/payment-methods-tab.component';
import { VendorAccountsTabComponent } from './components/vendor-accounts-tab/vendor-accounts-tab.component';
import { VendorChannelsTabComponent } from './components/vendor-channels-tab/vendor-channels-tab.component';
import {
  VendorDrillDownEvent,
  VendorsTabComponent,
} from './components/vendors-tab/vendors-tab.component';
import { VendorTabKey } from './vendors.types';

interface VendorTabItem {
  key: VendorTabKey;
  label: string;
  svgIcon: string;
}

const VALID_TABS: readonly VendorTabKey[] = [
  'vendors',
  'accounts',
  'methods',
  'channels',
  'vendor-channels',
];

@Component({
  selector: 'admin-vendors',
  standalone: true,
  templateUrl: './vendors.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatIconModule,
    PageHeaderComponent,
    VendorsTabComponent,
    VendorAccountsTabComponent,
    PaymentMethodsTabComponent,
    PaymentChannelsTabComponent,
    VendorChannelsTabComponent,
  ],
})
export class VendorsComponent implements OnInit {
  private readonly _route = inject(ActivatedRoute);
  private readonly _router = inject(Router);

  protected readonly activeTab = signal<VendorTabKey>('vendors');
  protected readonly vendorIdFilter = signal<string | null>(null);
  protected readonly paymentMethodIdFilter = signal<string | null>(null);

  protected readonly tabs: readonly VendorTabItem[] = [
    {
      key: 'vendors',
      label: 'Vendors',
      svgIcon: 'heroicons_outline:server-stack',
    },
    {
      key: 'accounts',
      label: 'Vendor Accounts',
      svgIcon: 'heroicons_outline:key',
    },
    {
      key: 'methods',
      label: 'Payment Methods',
      svgIcon: 'heroicons_outline:squares-2x2',
    },
    {
      key: 'channels',
      label: 'Payment Channels',
      svgIcon: 'heroicons_outline:credit-card',
    },
    {
      key: 'vendor-channels',
      label: 'Vendor Channels',
      svgIcon: 'heroicons_outline:arrows-right-left',
    },
  ];

  constructor() {
    this._route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const rawTab = params.get('tab') as VendorTabKey | null;
      this.activeTab.set(
        rawTab && VALID_TABS.includes(rawTab) ? rawTab : 'vendors'
      );

      const rawVendorId = params.get('vendorId')?.trim();
      this.vendorIdFilter.set(rawVendorId ? rawVendorId : null);

      const rawMethodId = params.get('paymentMethodId')?.trim();
      this.paymentMethodIdFilter.set(rawMethodId ? rawMethodId : null);
    });
  }

  ngOnInit(): void {
    if (!this._route.snapshot.queryParamMap.has('tab')) {
      this._navigateToTab('vendors');
    }
  }

  protected selectTab(tab: VendorTabKey): void {
    this._navigateToTab(tab);
  }

  protected onDrillDown(event: VendorDrillDownEvent): void {
    this._router.navigate([], {
      relativeTo: this._route,
      queryParams: {
        tab: event.tab,
        vendorId: event.vendorId,
      },
      queryParamsHandling: 'merge',
    });
  }

  protected onMethodDrillDown(event: PaymentMethodDrillDownEvent): void {
    this._router.navigate([], {
      relativeTo: this._route,
      queryParams: {
        tab: event.tab,
        paymentMethodId: event.paymentMethodId,
      },
      queryParamsHandling: 'merge',
    });
  }

  private _navigateToTab(tab: VendorTabKey): void {
    this._router.navigate([], {
      relativeTo: this._route,
      queryParams: {
        tab,
        vendorId: null,
        paymentMethodId: null,
      },
      queryParamsHandling: 'merge',
    });
  }
}
