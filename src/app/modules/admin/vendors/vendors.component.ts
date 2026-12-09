import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { forkJoin } from 'rxjs';
import { BadgeComponent } from 'app/shared/components/badge/badge.component';
import { ButtonComponent } from 'app/shared/components/button/button.component';
import { PageHeaderComponent } from 'app/shared/components/page-header/page-header.component';
import { VendorsService } from './vendors.service';
import { Vendor, VendorAccount, VendorChannel } from './vendors.types';
import { formatIdrAmountRange } from './vendors.util';

export interface VendorChannelGroup {
  methodCode: string;
  methodName: string;
  sortOrder: number;
  channels: VendorChannel[];
}

interface VendorChannelsState {
  loading: boolean;
  error: string | null;
  items: VendorChannel[];
  loaded: boolean;
}

@Component({
  selector: 'admin-vendors',
  standalone: true,
  templateUrl: './vendors.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DatePipe,
    MatIconModule,
    PageHeaderComponent,
    BadgeComponent,
    ButtonComponent,
  ],
})
export class VendorsComponent implements OnInit {
  private readonly _vendorApi = inject(VendorsService);

  protected readonly vendors = signal<Vendor[]>([]);
  protected readonly accounts = signal<VendorAccount[]>([]);
  protected readonly loadingMaster = signal<boolean>(false);
  protected readonly masterError = signal<string | null>(null);

  protected readonly masterSearch = signal<string>('');
  protected readonly collapsedVendorIds = signal<ReadonlySet<string>>(
    new Set()
  );

  protected readonly selectedVendorId = signal<string | null>(null);
  protected readonly selectedAccountId = signal<string | null>(null);

  protected readonly channelsByVendor = signal<
    Record<string, VendorChannelsState>
  >({});
  protected readonly channelSearch = signal<string>('');
  protected readonly channelStatusFilter = signal<'all' | 'active' | 'inactive'>(
    'all'
  );

  protected readonly accountsByVendorMap = computed(() => {
    const grouped: Record<string, VendorAccount[]> = {};
    for (const account of this.accounts()) {
      if (!grouped[account.vendorId]) {
        grouped[account.vendorId] = [];
      }
      grouped[account.vendorId].push(account);
    }
    return grouped;
  });

  protected readonly filteredVendors = computed(() => {
    const query = this.masterSearch().trim().toLowerCase();
    const accountMap = this.accountsByVendorMap();

    if (!query) {
      return this.vendors().map((vendor) => ({
        vendor,
        accounts: accountMap[vendor.id] ?? [],
      }));
    }

    return this.vendors()
      .map((vendor) => {
        const vendorMatches =
          vendor.name.toLowerCase().includes(query) ||
          vendor.code.toLowerCase().includes(query);

        const vendorAccounts = accountMap[vendor.id] ?? [];
        const matchingAccounts = vendorMatches
          ? vendorAccounts
          : vendorAccounts.filter(
              (acc) =>
                acc.name.toLowerCase().includes(query) ||
                acc.code.toLowerCase().includes(query) ||
                acc.environments.some((env) => env.toLowerCase().includes(query))
            );

        if (!vendorMatches && matchingAccounts.length === 0) {
          return null;
        }

        return { vendor, accounts: matchingAccounts };
      })
      .filter(
        (entry): entry is { vendor: Vendor; accounts: VendorAccount[] } =>
          entry !== null
      );
  });

  protected readonly selectedVendor = computed(
    () =>
      this.vendors().find((v) => v.id === this.selectedVendorId()) ?? null
  );

  protected readonly selectedAccount = computed(
    () =>
      this.accounts().find((a) => a.id === this.selectedAccountId()) ?? null
  );

  protected readonly activeChannelsState = computed<VendorChannelsState>(() => {
    const vendorId = this.selectedVendorId();
    if (!vendorId) {
      return { loading: false, error: null, items: [], loaded: false };
    }
    return (
      this.channelsByVendor()[vendorId] ?? {
        loading: false,
        error: null,
        items: [],
        loaded: false,
      }
    );
  });

  protected readonly filteredChannels = computed(() => {
    const state = this.activeChannelsState();
    const query = this.channelSearch().trim().toLowerCase();
    const status = this.channelStatusFilter();

    return state.items.filter((channel) => {
      if (status === 'active' && !channel.isActive) {
        return false;
      }
      if (status === 'inactive' && channel.isActive) {
        return false;
      }
      if (!query) {
        return true;
      }

      const fields = [
        channel.vendorChannelCode,
        channel.paymentChannel?.code ?? '',
        channel.paymentChannel?.name ?? '',
        channel.paymentChannel?.paymentMethod?.name ?? '',
        channel.paymentChannel?.paymentMethod?.code ?? '',
      ];
      return fields.some((f) => f.toLowerCase().includes(query));
    });
  });

  protected readonly groupedChannels = computed<VendorChannelGroup[]>(() => {
    const groups = new Map<string, VendorChannelGroup>();

    for (const channel of this.filteredChannels()) {
      const method = channel.paymentChannel?.paymentMethod;
      const methodCode = method?.code ?? 'OTHER';
      const methodName = method?.name ?? 'Other Channels';
      const sortOrder = method?.sortOrder ?? 999;

      let group = groups.get(methodCode);
      if (!group) {
        group = { methodCode, methodName, sortOrder, channels: [] };
        groups.set(methodCode, group);
      }
      group.channels.push(channel);
    }

    return Array.from(groups.values()).sort(
      (a, b) => a.sortOrder - b.sortOrder || a.methodName.localeCompare(b.methodName)
    );
  });

  protected readonly activeChannelsCount = computed(
    () => this.activeChannelsState().items.filter((c) => c.isActive).length
  );

  ngOnInit(): void {
    this._loadMasterData();
  }

  protected onMasterSearchInput(event: Event): void {
    this.masterSearch.set((event.target as HTMLInputElement).value);
  }

  protected clearMasterSearch(): void {
    this.masterSearch.set('');
  }

  protected onRefresh(): void {
    this.channelsByVendor.set({});
    this._loadMasterData(true);
  }

  protected isVendorExpanded(vendorId: string): boolean {
    if (this.masterSearch().trim().length > 0) {
      return true;
    }
    return !this.collapsedVendorIds().has(vendorId);
  }

  protected toggleVendorGroup(vendorId: string): void {
    const next = new Set(this.collapsedVendorIds());
    if (next.has(vendorId)) {
      next.delete(vendorId);
    } else {
      next.add(vendorId);
    }
    this.collapsedVendorIds.set(next);
  }

  protected selectAccount(vendor: Vendor, account: VendorAccount): void {
    const vendorChanged = this.selectedVendorId() !== vendor.id;
    this.selectedVendorId.set(vendor.id);
    this.selectedAccountId.set(account.id);

    if (vendorChanged) {
      this.channelSearch.set('');
      this.channelStatusFilter.set('all');
    }

    this._loadChannelsForVendor(vendor.id);
  }

  protected onChannelSearchInput(event: Event): void {
    this.channelSearch.set((event.target as HTMLInputElement).value);
  }

  protected clearChannelSearch(): void {
    this.channelSearch.set('');
  }

  protected setChannelStatusFilter(
    status: 'all' | 'active' | 'inactive'
  ): void {
    this.channelStatusFilter.set(status);
  }

  protected retryChannels(): void {
    const vendorId = this.selectedVendorId();
    if (!vendorId) {
      return;
    }
    this._loadChannelsForVendor(vendorId, true);
  }

  protected formatRange(channel: VendorChannel): string {
    return formatIdrAmountRange(channel.minAmount, channel.maxAmount);
  }

  protected formatExpiry(minutes: number): string {
    if (minutes >= 60 && minutes % 60 === 0) {
      return `${minutes / 60}h`;
    }
    return `${minutes}m`;
  }

  private _loadMasterData(forceChannels = false): void {
    this.loadingMaster.set(true);
    this.masterError.set(null);

    forkJoin({
      vendors: this._vendorApi.getVendors({
        perPage: 100,
        sortField: 'name',
        sortDirection: 'asc',
      }),
      accounts: this._vendorApi.getVendorAccounts({
        perPage: 100,
        sortField: 'name',
        sortDirection: 'asc',
      }),
    }).subscribe({
      next: ({ vendors, accounts }) => {
        this.vendors.set(vendors.data);
        this.accounts.set(accounts.data);
        this.loadingMaster.set(false);

        const currentAccount = accounts.data.find(
          (a) => a.id === this.selectedAccountId()
        );
        if (currentAccount) {
          this._loadChannelsForVendor(currentAccount.vendorId, forceChannels);
          return;
        }

        const firstVendorWithAccount = vendors.data.find((v) =>
          accounts.data.some((a) => a.vendorId === v.id)
        );
        if (firstVendorWithAccount) {
          const firstAccount = accounts.data.find(
            (a) => a.vendorId === firstVendorWithAccount.id
          );
          if (firstAccount) {
            this.selectedVendorId.set(firstVendorWithAccount.id);
            this.selectedAccountId.set(firstAccount.id);
            this._loadChannelsForVendor(
              firstVendorWithAccount.id,
              forceChannels
            );
          }
        }
      },
      error: () => {
        this.masterError.set(
          'Unable to load vendors and accounts. Please try again.'
        );
        this.loadingMaster.set(false);
      },
    });
  }

  private _loadChannelsForVendor(vendorId: string, force = false): void {
    const existing = this.channelsByVendor()[vendorId];
    if (!force && (existing?.loading || existing?.loaded)) {
      return;
    }

    this._setChannelsState(vendorId, {
      loading: true,
      error: null,
      items: existing?.items ?? [],
      loaded: false,
    });

    this._vendorApi
      .getVendorChannels({
        vendorId,
        perPage: 100,
        sortField: 'vendorChannelCode',
        sortDirection: 'asc',
      })
      .subscribe({
        next: (response) => {
          this._setChannelsState(vendorId, {
            loading: false,
            error: null,
            items: response.data,
            loaded: true,
          });
        },
        error: () => {
          this._setChannelsState(vendorId, {
            loading: false,
            error: 'Unable to load vendor channels. Please try again.',
            items: [],
            loaded: false,
          });
        },
      });
  }

  private _setChannelsState(
    vendorId: string,
    state: VendorChannelsState
  ): void {
    this.channelsByVendor.update((current) => ({
      ...current,
      [vendorId]: state,
    }));
  }
}
