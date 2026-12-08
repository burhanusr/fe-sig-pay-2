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
  PaymentChannelQueryParams,
  PaymentMethod,
} from '../../vendors.types';

@Component({
  selector: 'admin-payment-channels-tab',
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
  templateUrl: './payment-channels-tab.component.html',
})
export class PaymentChannelsTabComponent implements OnInit {
  private readonly _vendorApi = inject(VendorsService);

  readonly initialPaymentMethodId = input<string | null>(null);

  protected readonly paymentMethods = signal<PaymentMethod[]>([]);
  protected readonly rows = signal<PaymentChannel[]>([]);
  protected readonly pagination = signal<PaginatedResponse<
    PaymentChannel[]
  > | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly search = signal('');
  protected readonly paymentMethodFilter = new FormControl<string>('all', {
    nonNullable: true,
  });
  protected readonly isActiveFilter = new FormControl<string>('all', {
    nonNullable: true,
  });
  protected readonly sortField = signal<string>('sortOrder');
  protected readonly sortDirection = signal<'asc' | 'desc' | ''>('asc');
  protected readonly page = signal(1);
  protected readonly perPage = signal(15);

  protected readonly showReset = computed(
    () =>
      this.search().trim() !== '' ||
      this.paymentMethodFilter.value !== 'all' ||
      this.isActiveFilter.value !== 'all'
  );

  protected readonly columns: DataTableColumn[] = [
    { key: 'code', label: 'Code', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'paymentMethod', label: 'Payment Method' },
    { key: 'sortOrder', label: 'Sort Order', sortable: true, align: 'right' },
    {
      key: 'vendorChannelsCount',
      label: 'Vendor Channels',
      align: 'right',
    },
    { key: 'isActive', label: 'Status' },
    { key: 'actions', label: 'Actions', align: 'right' },
  ];

  private _initialized = false;

  constructor() {
    effect(() => {
      const initialId = this.initialPaymentMethodId();
      const nextValue = initialId !== null ? initialId : 'all';
      if (this.paymentMethodFilter.value !== nextValue) {
        this.paymentMethodFilter.setValue(nextValue);
        if (this._initialized) {
          this.page.set(1);
          this._fetchChannels();
        }
      }
    });
  }

  ngOnInit(): void {
    this._initialized = true;
    this._loadPaymentMethods();
    this._fetchChannels();
  }

  protected onSearchChange(value: string): void {
    this.search.set(value);
    this.page.set(1);
    this._fetchChannels();
  }

  protected applyFilters(): void {
    this.page.set(1);
    this._fetchChannels();
  }

  protected resetFilters(): void {
    this.search.set('');
    this.paymentMethodFilter.setValue('all');
    this.isActiveFilter.setValue('all');
    this.page.set(1);
    this._fetchChannels();
  }

  protected onSortChange(event: DataTableSortEvent): void {
    this.sortField.set(event.sortField);
    this.sortDirection.set(event.sortDirection);
    this.page.set(1);
    this._fetchChannels();
  }

  protected onPageChange(event: DataTablePageEvent): void {
    this.page.set(event.page);
    this.perPage.set(event.perPage);
    this._fetchChannels();
  }

  private _loadPaymentMethods(): void {
    this._vendorApi
      .getPaymentMethods({
        perPage: 100,
        sortField: 'sortOrder',
        sortDirection: 'asc',
      })
      .subscribe({
        next: (response) => {
          this.paymentMethods.set(
            Array.isArray(response.data) ? response.data : []
          );
        },
      });
  }

  private _fetchChannels(): void {
    this.loading.set(true);
    this.error.set(null);

    const query: PaymentChannelQueryParams = {
      page: this.page(),
      perPage: this.perPage(),
      sortField: this.sortField(),
      sortDirection: this.sortDirection(),
    };

    const trimmedSearch = this.search().trim();
    if (trimmedSearch !== '') {
      query.search = trimmedSearch;
    }
    if (this.paymentMethodFilter.value !== 'all') {
      query.paymentMethodId = this.paymentMethodFilter.value;
    }
    if (this.isActiveFilter.value !== 'all') {
      query.isActive = this.isActiveFilter.value === 'true';
    }

    this._vendorApi
      .getPaymentChannels(query)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          this.rows.set(Array.isArray(response.data) ? response.data : []);
          this.pagination.set(response);
        },
        error: (err) => {
          this.error.set(
            err instanceof Error
              ? err.message
              : 'Unable to load payment channels.'
          );
        },
      });
  }
}
