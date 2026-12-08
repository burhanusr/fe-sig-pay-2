import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { PaginatedResponse } from 'app/core/api';
import { BadgeComponent } from 'app/shared/components/badge/badge.component';
import { ButtonComponent } from 'app/shared/components/button/button.component';
import {
  DataTableColumn,
  DataTableComponent,
  DataTablePageEvent,
  DataTableSortEvent,
} from 'app/shared/components/data-table/data-table.component';
import { DataToolbarComponent } from 'app/shared/components/data-toolbar/data-toolbar.component';
import { finalize } from 'rxjs';
import { VendorsService } from '../../vendors.service';
import {
  PaymentChannel,
  Vendor,
  VendorChannel,
  VendorChannelQueryParams,
} from '../../vendors.types';
import { formatIdrAmountRange } from '../../vendors.util';

@Component({
  selector: 'admin-vendor-channels-tab',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    DataToolbarComponent,
    DataTableComponent,
    BadgeComponent,
    ButtonComponent,
  ],
  templateUrl: './vendor-channels-tab.component.html',
})
export class VendorChannelsTabComponent implements OnInit {
  private readonly _vendorApi = inject(VendorsService);

  readonly initialVendorId = input<string | null>(null);

  protected readonly vendors = signal<Vendor[]>([]);
  protected readonly paymentChannels = signal<PaymentChannel[]>([]);
  protected readonly rows = signal<VendorChannel[]>([]);
  protected readonly pagination = signal<PaginatedResponse<
    VendorChannel[]
  > | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly search = signal('');
  protected readonly vendorFilter = new FormControl<string>('all', {
    nonNullable: true,
  });
  protected readonly paymentChannelFilter = new FormControl<string>('all', {
    nonNullable: true,
  });
  protected readonly isActiveFilter = new FormControl<string>('all', {
    nonNullable: true,
  });
  protected readonly sortField = signal<string>('vendorChannelCode');
  protected readonly sortDirection = signal<'asc' | 'desc' | ''>('asc');
  protected readonly page = signal(1);
  protected readonly perPage = signal(15);

  protected readonly showReset = computed(
    () =>
      this.search().trim() !== '' ||
      this.vendorFilter.value !== 'all' ||
      this.paymentChannelFilter.value !== 'all' ||
      this.isActiveFilter.value !== 'all'
  );

  protected readonly columns: DataTableColumn[] = [
    { key: 'vendor', label: 'Vendor' },
    { key: 'paymentChannel', label: 'Payment Channel' },
    { key: 'vendorChannelCode', label: 'Vendor Code', sortable: true },
    { key: 'amountRange', label: 'Amount Range (IDR)', align: 'right' },
    {
      key: 'defaultExpiryMinutes',
      label: 'Default Expiry',
      sortable: true,
      align: 'right',
    },
    { key: 'supportsCancel', label: 'Cancel', align: 'center' },
    { key: 'isActive', label: 'Status', align: 'center' },
  ];

  private _initialized = false;

  constructor() {
    effect(() => {
      const initialVendorId = this.initialVendorId();
      if (!this._initialized) {
        return;
      }
      const nextValue =
        initialVendorId !== null && initialVendorId !== ''
          ? initialVendorId
          : 'all';
      if (this.vendorFilter.value !== nextValue) {
        this.vendorFilter.setValue(nextValue, { emitEvent: false });
        this.page.set(1);
        this.loadVendorChannels();
      }
    });
  }

  ngOnInit(): void {
    const initialVendorId = this.initialVendorId();
    if (initialVendorId !== null && initialVendorId !== '') {
      this.vendorFilter.setValue(initialVendorId, {
        emitEvent: false,
      });
    }
    this._initialized = true;
    this._loadFilterOptions();
    this.loadVendorChannels();
  }

  protected loadVendorChannels(): void {
    this.loading.set(true);
    this.error.set(null);

    const query: VendorChannelQueryParams = {
      page: this.page(),
      perPage: this.perPage(),
      sortField: this.sortField(),
      sortDirection: this.sortDirection(),
    };

    const search = this.search().trim();
    if (search) {
      query.search = search;
    }

    if (this.vendorFilter.value !== 'all') {
      query.vendorId = this.vendorFilter.value;
    }

    if (this.paymentChannelFilter.value !== 'all') {
      query.paymentChannelId = this.paymentChannelFilter.value;
    }

    if (this.isActiveFilter.value !== 'all') {
      query.isActive = this.isActiveFilter.value === 'active';
    }

    this._vendorApi
      .getVendorChannels(query)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          this.rows.set(response.data ?? []);
          this.pagination.set(response);
        },
        error: (err: unknown) => {
          this.error.set(
            err instanceof Error
              ? err.message
              : 'Failed to load vendor channels.'
          );
        },
      });
  }

  protected onSearchChange(value: string): void {
    this.search.set(value);
    this.page.set(1);
    this.loadVendorChannels();
  }

  protected onFilterChange(): void {
    this.page.set(1);
    this.loadVendorChannels();
  }

  protected resetFilters(): void {
    this.search.set('');
    this.vendorFilter.setValue('all', { emitEvent: false });
    this.paymentChannelFilter.setValue('all', { emitEvent: false });
    this.isActiveFilter.setValue('all', { emitEvent: false });
    this.page.set(1);
    this.loadVendorChannels();
  }

  protected onSortChange(event: DataTableSortEvent): void {
    this.sortField.set(event.sortField);
    this.sortDirection.set(event.sortDirection || 'asc');
    this.page.set(1);
    this.loadVendorChannels();
  }

  protected onPageChange(event: DataTablePageEvent): void {
    this.page.set(event.page);
    this.perPage.set(event.perPage);
    this.loadVendorChannels();
  }

  protected formatAmountRange(channel: VendorChannel): string {
    return formatIdrAmountRange(channel.minAmount, channel.maxAmount);
  }

  private _loadFilterOptions(): void {
    this._vendorApi.getVendors({ page: 1, perPage: 100 }).subscribe({
      next: (res) => this.vendors.set(res.data),
    });
    this._vendorApi.getPaymentChannels({ page: 1, perPage: 100 }).subscribe({
      next: (res) => this.paymentChannels.set(res.data ?? []),
    });
  }
}
