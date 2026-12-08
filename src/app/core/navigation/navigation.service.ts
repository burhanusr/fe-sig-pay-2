import { Injectable, computed, inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { FuseNavigationItem } from '@fuse/components/navigation';
import { AuthService } from 'app/core/auth/auth.service';
import { AuthPermission } from 'app/core/auth/auth.types';
import { Navigation } from 'app/core/navigation/navigation.types';

interface SigPayNavItem extends FuseNavigationItem {
  permission?: AuthPermission;
}

const ADMIN_NAV_ITEMS: SigPayNavItem[] = [
  {
    id: 'dashboard',
    title: 'Dashboard',
    type: 'basic',
    icon: 'heroicons_outline:chart-pie',
    link: '/admin/dashboard',
  },
  {
    id: 'vendors',
    title: 'Vendors',
    type: 'basic',
    icon: 'heroicons_outline:building-library',
    link: '/admin/vendors',
    permission: 'vendors.view',
  },
  {
    id: 'tenants',
    title: 'Tenants',
    type: 'basic',
    icon: 'heroicons_outline:building-office-2',
    link: '/admin/tenants',
    permission: 'tenants.view',
  },
  {
    id: 'payments',
    title: 'Payments',
    type: 'basic',
    icon: 'heroicons_outline:credit-card',
    link: '/admin/payments',
    permission: 'payments.view',
  },
  {
    id: 'webhooks',
    title: 'Webhook Deliveries',
    type: 'basic',
    icon: 'heroicons_outline:bolt',
    link: '/admin/webhooks',
    permission: 'webhooks.view',
  },
];

@Injectable({ providedIn: 'root' })
export class NavigationService {
  private readonly _authService = inject(AuthService);

  readonly navigation = computed<Navigation>(() => {
    const visibleItems = ADMIN_NAV_ITEMS.filter((item) =>
      this._authService.hasPermission(item.permission)
    );

    return {
      compact: visibleItems,
      default: visibleItems,
      futuristic: visibleItems,
      horizontal: visibleItems,
    };
  });

  readonly navigation$ = toObservable(this.navigation);
}
