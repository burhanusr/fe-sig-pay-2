import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  output,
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
  PaymentMethod,
  PaymentMethodQueryParams,
  VendorTabKey,
} from '../../vendors.types';

export interface PaymentMethodDrillDownEvent {
  tab: VendorTabKey;
  paymentMethodId: string;
}

@Component({
  selector: 'admin-payment-methods-tab',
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
  templateUrl: './payment-methods-tab.component.html',
})
export class PaymentMethodsTabComponent implements OnInit {
  private readonly _vendorApi = inject(VendorsService);

  readonly drillDown = output<PaymentMethodDrillDownEvent>();

  protected readonly rows = signal<PaymentMethod[]>([]);
  protected readonly pagination = signal<PaginatedResponse<
    PaymentMethod[]
  > | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly search = signal('');
  protected readonly isActiveFilter = new FormControl<string>('all', {
    nonNullable: true,
  });
  protected readonly sortField = signal<string>('sortOrder');
  protected readonly sortDirection = signal<'asc' | 'desc' | ''>('asc');
  protected readonly page = signal(1);
  protected readonly perPage = signal(15);

  protected readonly showReset = computed(
    () => this.search().trim() !== '' || this.isActiveFilter.value !== 'all'
  );

  protected readonly columns: DataTableColumn[] = [
    { key: 'code', label: 'Code', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'sortOrder', label: 'Sort Order', sortable: true, align: 'right' },
    {
      key: 'paymentChannelsCount',
      label: 'Channels',
      align: 'right',
    },
    { key: 'isActive', label: 'Status' },
    { key: 'actions', label: 'Actions', align: 'right' },
  ];

  ngOnInit(): void {
    this._fetchMethods();
  }

  protected onSearchChange(value: string): void {
    this.search.set(value);
    this.page.set(1);
    this._fetchMethods();
  }

  protected applyFilters(): void {
    this.page.set(1);
    this._fetchMethods();
  }

  protected resetFilters(): void {
    this.search.set('');
    this.isActiveFilter.setValue('all');
    this.page.set(1);
    this._fetchMethods();
  }

  protected onSortChange(event: DataTableSortEvent): void {
    this.sortField.set(event.sortField);
    this.sortDirection.set(event.sortDirection);
    this.page.set(1);
    this._fetchMethods();
  }

  protected onPageChange(event: DataTablePageEvent): void {
    this.page.set(event.page);
    this.perPage.set(event.perPage);
    this._fetchMethods();
  }

  protected drillDownToChannels(method: PaymentMethod): void {
    this.drillDown.emit({ tab: 'channels', paymentMethodId: method.id });
  }

  private _fetchMethods(): void {
    this.loading.set(true);
    this.error.set(null);

    const query: PaymentMethodQueryParams = {
      page: this.page(),
      perPage: this.perPage(),
      sortField: this.sortField(),
      sortDirection: this.sortDirection(),
    };

    const trimmedSearch = this.search().trim();
    if (trimmedSearch !== '') {
      query.search = trimmedSearch;
    }
    if (this.isActiveFilter.value !== 'all') {
      query.isActive = this.isActiveFilter.value === 'true';
    }

    this._vendorApi
      .getPaymentMethods(query)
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
              : 'Unable to load payment methods.'
          );
        },
      });
  }
}
