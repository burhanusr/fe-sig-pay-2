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
import { MatDialog } from '@angular/material/dialog';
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
import { VendorsService } from '../../vendors.service';
import { Vendor, VendorTabKey } from '../../vendors.types';
import { VendorDetailDialogComponent } from '../vendor-detail-dialog/vendor-detail-dialog.component';

export interface VendorDrillDownEvent {
  tab: VendorTabKey;
  vendorId: string;
}

@Component({
  selector: 'admin-vendors-tab',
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
  templateUrl: './vendors-tab.component.html',
})
export class VendorsTabComponent implements OnInit {
  private readonly _vendorApi = inject(VendorsService);
  private readonly _dialog = inject(MatDialog);

  readonly drillDown = output<VendorDrillDownEvent>();

  protected readonly rows = signal<Vendor[]>([]);
  protected readonly pagination = signal<PaginatedResponse<Vendor[]> | null>(
    null
  );
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly search = signal('');
  protected readonly isActiveFilter = new FormControl<string>('all', {
    nonNullable: true,
  });
  protected readonly sortField = signal<string>('name');
  protected readonly sortDirection = signal<'asc' | 'desc' | ''>('asc');
  protected readonly page = signal(1);
  protected readonly perPage = signal(15);

  protected readonly showReset = computed(
    () => this.search().length > 0 || this.isActiveFilter.value !== 'all'
  );

  protected readonly columns: DataTableColumn[] = [
    { key: 'code', label: 'Code', sortable: true },
    { key: 'name', label: 'Vendor Name', sortable: true },
    { key: 'vendorAccountsCount', label: 'Accounts', sortable: false },
    { key: 'vendorChannelsCount', label: 'Channels', sortable: false },
    { key: 'isActive', label: 'Status', sortable: true },
    { key: 'actions', label: 'Actions', sortable: false, align: 'right' },
  ];

  ngOnInit(): void {
    this._loadVendors();
  }

  protected onSearchChange(value: string): void {
    this.search.set(value);
    this.page.set(1);
    this._loadVendors();
  }

  protected onStatusFilterChange(): void {
    this.page.set(1);
    this._loadVendors();
  }

  protected onReset(): void {
    this.search.set('');
    this.isActiveFilter.setValue('all');
    this.page.set(1);
    this._loadVendors();
  }

  protected onRefresh(): void {
    this._loadVendors();
  }

  protected onSortChange(event: DataTableSortEvent): void {
    this.sortField.set(event.sortField);
    this.sortDirection.set(event.sortDirection);
    this.page.set(1);
    this._loadVendors();
  }

  protected onPageChange(event: DataTablePageEvent): void {
    this.page.set(event.page);
    this.perPage.set(event.perPage);
    this._loadVendors();
  }

  protected openDetail(vendor: Vendor): void {
    this._dialog.open(VendorDetailDialogComponent, {
      width: '540px',
      maxWidth: '95vw',
      data: { vendor },
    });
  }

  protected navigateToAccounts(vendor: Vendor, event: Event): void {
    event.stopPropagation();
    this.drillDown.emit({ tab: 'accounts', vendorId: vendor.id });
  }

  protected navigateToChannels(vendor: Vendor, event: Event): void {
    event.stopPropagation();
    this.drillDown.emit({ tab: 'vendor-channels', vendorId: vendor.id });
  }

  private _loadVendors(): void {
    this.loading.set(true);
    this.error.set(null);

    const filterValue = this.isActiveFilter.value;
    const isActive =
      filterValue === 'active'
        ? true
        : filterValue === 'inactive'
          ? false
          : undefined;

    this._vendorApi
      .getVendors({
        page: this.page(),
        perPage: this.perPage(),
        search: this.search() || undefined,
        isActive,
        sortField: this.sortField(),
        sortDirection: this.sortDirection(),
      })
      .subscribe({
        next: (response) => {
          this.rows.set(response.data);
          this.pagination.set(response);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Unable to load vendors. Please try again.');
          this.loading.set(false);
        },
      });
  }
}
