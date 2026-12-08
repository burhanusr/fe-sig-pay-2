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
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { PaginatedResponse } from 'app/core/api';
import { BadgeComponent } from 'app/shared/components/badge/badge.component';
import { ButtonComponent } from 'app/shared/components/button/button.component';
import { ChipComponent } from 'app/shared/components/chip/chip.component';
import {
  DataTableColumn,
  DataTableComponent,
  DataTablePageEvent,
  DataTableSortEvent,
} from 'app/shared/components/data-table/data-table.component';
import { DataToolbarComponent } from 'app/shared/components/data-toolbar/data-toolbar.component';
import { finalize } from 'rxjs';
import { VendorsService } from '../../vendors.service';
import { Vendor, VendorAccount, VendorEnvironment } from '../../vendors.types';

@Component({
  selector: 'admin-vendor-accounts-tab',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    DataToolbarComponent,
    DataTableComponent,
    BadgeComponent,
    ChipComponent,
    ButtonComponent,
  ],
  templateUrl: './vendor-accounts-tab.component.html',
})
export class VendorAccountsTabComponent implements OnInit {
  private readonly _vendorApi = inject(VendorsService);

  readonly initialVendorId = input<string | null>(null);

  protected readonly vendors = signal<Vendor[]>([]);
  protected readonly rows = signal<VendorAccount[]>([]);
  protected readonly pagination = signal<PaginatedResponse<
    VendorAccount[]
  > | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly search = signal('');
  protected readonly vendorFilter = new FormControl<string>('all', {
    nonNullable: true,
  });
  protected readonly environmentFilter = new FormControl<string>('all', {
    nonNullable: true,
  });
  protected readonly sortField = signal<string>('name');
  protected readonly sortDirection = signal<'asc' | 'desc' | ''>('asc');
  protected readonly page = signal(1);
  protected readonly perPage = signal(15);

  protected readonly showReset = computed(
    () =>
      this.search().trim() !== '' ||
      this.vendorFilter.value !== 'all' ||
      this.environmentFilter.value !== 'all'
  );

  protected readonly columns: DataTableColumn[] = [
    { key: 'code', label: 'Code', sortable: true },
    { key: 'name', label: 'Account', sortable: true },
    { key: 'vendor', label: 'Vendor' },
    { key: 'environment', label: 'Environment', sortable: true },
    { key: 'updatedAt', label: 'Updated', sortable: true },
  ];

  constructor() {
    effect(() => {
      const deepLinkedVendorId = this.initialVendorId();
      if (deepLinkedVendorId !== null) {
        if (this.vendorFilter.value !== deepLinkedVendorId) {
          this.vendorFilter.setValue(deepLinkedVendorId, { emitEvent: false });
          this.page.set(1);
          this._fetchAccounts();
        }
      }
    });

    this.vendorFilter.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.page.set(1);
      this._fetchAccounts();
    });

    this.environmentFilter.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.page.set(1);
        this._fetchAccounts();
      });
  }

  ngOnInit(): void {
    const deepLinkedVendorId = this.initialVendorId();
    if (deepLinkedVendorId !== null) {
      this.vendorFilter.setValue(deepLinkedVendorId, {
        emitEvent: false,
      });
    }
    this._fetchVendors();
    this._fetchAccounts();
  }

  protected onSearchChange(value: string): void {
    this.search.set(value);
    this.page.set(1);
    this._fetchAccounts();
  }

  protected onResetFilters(): void {
    this.search.set('');
    this.vendorFilter.setValue('all', { emitEvent: false });
    this.environmentFilter.setValue('all', { emitEvent: false });
    this.page.set(1);
    this._fetchAccounts();
  }

  protected onSortChange(event: DataTableSortEvent): void {
    this.sortField.set(event.sortField);
    this.sortDirection.set(event.sortDirection || 'asc');
    this.page.set(1);
    this._fetchAccounts();
  }

  protected onPageChange(event: DataTablePageEvent): void {
    this.page.set(event.page);
    this.perPage.set(event.perPage);
    this._fetchAccounts();
  }

  protected retry(): void {
    this._fetchAccounts();
  }

  private _fetchVendors(): void {
    this._vendorApi
      .getVendors({ perPage: 100, sortField: 'name', sortDirection: 'asc' })
      .subscribe({
        next: (res) => {
          this.vendors.set(res.data ?? []);
        },
      });
  }

  private _fetchAccounts(): void {
    this.loading.set(true);
    this.error.set(null);

    const vendorVal = this.vendorFilter.value;
    const envVal = this.environmentFilter.value;

    this._vendorApi
      .getVendorAccounts({
        page: this.page(),
        perPage: this.perPage(),
        search: this.search().trim() || undefined,
        vendorId: vendorVal !== 'all' ? vendorVal : undefined,
        environment:
          envVal !== 'all' ? (envVal as VendorEnvironment) : undefined,
        sortField: this.sortField(),
        sortDirection: this.sortDirection(),
      })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (res) => {
          this.rows.set(res.data ?? []);
          this.pagination.set(res);
        },
        error: () => {
          this.error.set('Unable to load vendor accounts. Please try again.');
        },
      });
  }
}
