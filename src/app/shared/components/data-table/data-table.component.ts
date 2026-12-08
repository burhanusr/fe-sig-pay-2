import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  computed,
  contentChildren,
  input,
  output,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { PaginatedResponse } from 'app/core/api';
import { ButtonComponent } from '../button/button.component';

export interface DataTableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  mono?: boolean;
  align?: 'left' | 'right' | 'center';
}

export interface DataTableSortEvent {
  sortField: string;
  sortDirection: 'asc' | 'desc';
}

export interface DataTablePageEvent {
  page: number;
  perPage: number;
}

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [NgTemplateOutlet, MatIconModule, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="w-full overflow-x-auto">
      <table class="w-full border-collapse text-left">
        <thead>
          <tr
            class="border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 border-b"
          >
            @for (col of columns(); track col.key) {
              <th
                scope="col"
                class="text-secondary px-3 py-2.5 text-sm font-semibold uppercase tracking-wider"
                [class]="{
                  'text-right': col.align === 'right',
                  'text-center': col.align === 'center',
                  'cursor-pointer': !!col.sortable,
                  'select-none': !!col.sortable
                }"
                (click)="col.sortable ? _toggleSort(col.key) : null"
              >
                <span class="inline-flex items-center gap-1">
                  {{ col.label }}
                  @if (col.sortable && sortField() === col.key) {
                    <mat-icon
                      [svgIcon]="
                        sortDirection() === 'asc'
                          ? 'heroicons_mini:chevron-up'
                          : 'heroicons_mini:chevron-down'
                      "
                      class="icon-size-3.5 text-primary"
                    ></mat-icon>
                  }
                </span>
              </th>
            }
          </tr>
        </thead>

        <tbody class="divide-slate-200 dark:divide-slate-700 divide-y">
          @if (loading()) {
            @for (skeleton of _skeletonRows; track skeleton) {
              <tr>
                @for (col of columns(); track col.key) {
                  <td class="px-3 py-3">
                    <div class="bg-slate-200 dark:bg-slate-700 h-4 w-3/4 animate-pulse rounded"></div>
                  </td>
                }
              </tr>
            }
          } @else if (rows().length === 0) {
            <tr>
              <td [attr.colspan]="columns().length" class="px-4 py-10 text-center">
                <p class="text-default text-base font-medium">
                  {{ emptyTitle() || 'No data available' }}
                </p>
                @if (emptyDescription()) {
                  <p class="text-secondary mt-1 text-sm">{{ emptyDescription() }}</p>
                }
              </td>
            </tr>
          } @else {
            @for (row of rows(); track _trackBy(row, $index)) {
              <tr
                class="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors"
                [class]="{ 'cursor-pointer': rowClickable() }"
                (click)="rowClickable() ? rowClick.emit(row) : null"
              >
                @for (col of columns(); track col.key) {
                  <td
                    class="text-default px-3 py-2.5 text-sm lg:text-md"
                    [class]="{
                      'font-mono': !!col.mono,
                      'tabular-nums': !!col.mono,
                      'text-right': col.align === 'right',
                      'text-center': col.align === 'center'
                    }"
                  >
                    @if (_cellTemplate(); as tpl) {
                      <ng-container
                        *ngTemplateOutlet="tpl; context: { $implicit: row, column: col }"
                      ></ng-container>
                    } @else {
                      {{ $any(row)[col.key] ?? '—' }}
                    }
                  </td>
                }
              </tr>
            }
          }
        </tbody>
      </table>
    </div>

    @if (pagination(); as pag) {
      <div
        class="border-slate-200/80 dark:border-slate-700/80 flex flex-col gap-3 border-t px-5 py-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <p class="text-secondary text-xs">
          Showing {{ pag.from || 0 }}–{{ pag.to || 0 }} of {{ pag.total || 0 }}
        </p>

        <div class="flex items-center gap-2">
          <app-button
            variant="outline"
            color="neutral"
            size="xs"
            [disabled]="pag.current_page <= 1"
            (clicked)="_goToPage(pag.current_page - 1, pag.per_page)"
          >
            Previous
          </app-button>
          <span class="text-secondary font-mono text-xs">
            {{ pag.current_page }} / {{ pag.last_page }}
          </span>
          <app-button
            variant="outline"
            color="neutral"
            size="xs"
            [disabled]="pag.current_page >= pag.last_page"
            (clicked)="_goToPage(pag.current_page + 1, pag.per_page)"
          >
            Next
          </app-button>
        </div>
      </div>
    }
  `,
})
export class DataTableComponent<T = Record<string, unknown>> {
  protected readonly _skeletonRows = [1, 2, 3, 4, 5];
  private readonly _templates = contentChildren<TemplateRef<unknown>>('cellTemplate');
  protected readonly _cellTemplate = computed(() => this._templates()[0] ?? null);

  readonly columns = input.required<DataTableColumn[]>();
  readonly rows = input<T[]>([]);
  readonly pagination = input<PaginatedResponse<T[]> | null>(null);
  readonly loading = input<boolean>(false);
  readonly sortField = input<string | undefined>(undefined);
  readonly sortDirection = input<'asc' | 'desc'>('desc');
  readonly emptyTitle = input<string | undefined>(undefined);
  readonly emptyDescription = input<string | undefined>(undefined);
  readonly rowClickable = input<boolean>(false);

  readonly sortChange = output<DataTableSortEvent>();
  readonly pageChange = output<DataTablePageEvent>();
  readonly rowClick = output<T>();

  protected _toggleSort(field: string): void {
    const nextDirection: 'asc' | 'desc' =
      this.sortField() === field && this.sortDirection() === 'asc' ? 'desc' : 'asc';
    this.sortChange.emit({ sortField: field, sortDirection: nextDirection });
  }

  protected _goToPage(page: number, perPage: number): void {
    this.pageChange.emit({ page, perPage });
  }

  protected _trackBy(row: T, index: number): unknown {
    const record = row as Record<string, unknown>;
    return record?.['id'] ?? index;
  }
}
