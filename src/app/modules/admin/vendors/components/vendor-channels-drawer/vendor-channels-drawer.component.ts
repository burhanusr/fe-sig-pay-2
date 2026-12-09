import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FuseDrawerComponent } from '@fuse/components/drawer';
import { BadgeComponent } from 'app/shared/components/badge/badge.component';
import { VendorsService } from '../../vendors.service';
import { Vendor, VendorAccount, VendorChannel } from '../../vendors.types';
import { formatIdrAmountRange } from '../../vendors.util';

@Component({
  selector: 'admin-vendor-channels-drawer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FuseDrawerComponent,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    BadgeComponent,
  ],
  templateUrl: './vendor-channels-drawer.component.html',
})
export class VendorChannelsDrawerComponent {
  private readonly _vendorApi = inject(VendorsService);
  private readonly _drawer = viewChild<FuseDrawerComponent>('channelsDrawer');

  readonly open = input<boolean>(false);
  readonly vendor = input<Vendor | null>(null);
  readonly account = input<VendorAccount | null>(null);
  readonly closed = output<void>();

  protected readonly channels = signal<VendorChannel[]>([]);
  protected readonly loading = signal<boolean>(false);
  protected readonly error = signal<string | null>(null);
  protected readonly search = signal<string>('');
  protected readonly statusFilter = signal<'all' | 'active' | 'inactive'>(
    'all'
  );

  private _loadedVendorId: string | null = null;

  protected readonly filteredChannels = computed(() => {
    const query = this.search().trim().toLowerCase();
    const status = this.statusFilter();

    return this.channels().filter((channel) => {
      if (status === 'active' && !channel.isActive) {
        return false;
      }
      if (status === 'inactive' && channel.isActive) {
        return false;
      }
      if (!query) {
        return true;
      }

      const haystacks = [
        channel.vendorChannelCode,
        channel.paymentChannel?.code ?? '',
        channel.paymentChannel?.name ?? '',
        channel.paymentChannel?.paymentMethod?.name ?? '',
        channel.paymentChannel?.paymentMethod?.code ?? '',
      ];

      return haystacks.some((value) => value.toLowerCase().includes(query));
    });
  });

  protected readonly activeCount = computed(
    () => this.channels().filter((c) => c.isActive).length
  );

  constructor() {
    effect(() => {
      const isOpen = this.open();
      const drawer = this._drawer();
      const currentVendor = this.vendor();

      if (drawer) {
        if (isOpen && !drawer.opened) {
          drawer.open();
        } else if (!isOpen && drawer.opened) {
          drawer.close();
        }
      }

      if (isOpen && currentVendor) {
        this.search.set('');
        this.statusFilter.set('all');
        this._loadChannels(currentVendor.id);
      }
    });
  }

  protected onOpenedChanged(opened: boolean): void {
    if (!opened && this.open()) {
      this.closed.emit();
    }
  }

  protected closeDrawer(): void {
    this._drawer()?.close();
    this.closed.emit();
  }

  protected onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.search.set(target.value);
  }

  protected setStatusFilter(filter: 'all' | 'active' | 'inactive'): void {
    this.statusFilter.set(filter);
  }

  protected retryLoad(): void {
    const currentVendor = this.vendor();
    if (!currentVendor) {
      return;
    }
    this._loadedVendorId = null;
    this._loadChannels(currentVendor.id);
  }

  protected formatRange(channel: VendorChannel): string {
    return formatIdrAmountRange(channel.minAmount, channel.maxAmount);
  }

  protected formatExpiry(minutes: number): string {
    if (minutes >= 60 && minutes % 60 === 0) {
      const hours = minutes / 60;
      return `${hours}h`;
    }
    return `${minutes}m`;
  }

  private _loadChannels(vendorId: string): void {
    if (this._loadedVendorId === vendorId && this.channels().length > 0) {
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this._vendorApi
      .getVendorChannels({
        vendorId,
        perPage: 100,
        sortField: 'vendorChannelCode',
        sortDirection: 'asc',
      })
      .subscribe({
        next: (response) => {
          this.channels.set(response.data);
          this._loadedVendorId = vendorId;
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Unable to load vendor channels. Please try again.');
          this.loading.set(false);
        },
      });
  }
}
