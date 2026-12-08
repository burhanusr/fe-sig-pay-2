import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  output,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { ButtonComponent } from '../button/button.component';

@Component({
  selector: 'app-data-toolbar',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    ButtonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="border-slate-200/80 dark:border-slate-700/80 flex flex-col gap-3 border-b px-5 py-4 lg:flex-row lg:items-center lg:justify-between"
    >
      <div class="flex flex-1 flex-wrap items-center gap-3">
        <mat-form-field
          class="fuse-mat-small w-full sm:max-w-xs"
          floatLabel="always"
          subscriptSizing="dynamic"
        >
          <mat-icon
            matPrefix
            svgIcon="heroicons_outline:magnifying-glass"
            class="icon-size-4 text-hint mr-1"
          ></mat-icon>
          <input
            matInput
            [formControl]="_searchControl"
            [placeholder]="searchPlaceholder() || 'Search'"
          />
          @if (_searchControl.value) {
            <button
              matSuffix
              type="button"
              (click)="reset()"
              aria-label="Clear search"
              class="text-hint hover:text-default mr-1 flex items-center"
            >
              <mat-icon svgIcon="heroicons_mini:x-mark" class="icon-size-4"></mat-icon>
            </button>
          }
        </mat-form-field>

        <ng-content select="[toolbarFilters]"></ng-content>
      </div>

      <div class="flex shrink-0 items-center gap-2">
        @if (showReset()) {
          <app-button variant="outline" color="neutral" size="sm" (clicked)="reset()">
            Reset
          </app-button>
        }
        @if (showRefresh()) {
          <app-button
            variant="outline"
            color="neutral"
            size="sm"
            icon="heroicons_outline:arrow-path"
            (clicked)="refresh.emit()"
          >
            Refresh
          </app-button>
        }
        <ng-content select="[toolbarActions]"></ng-content>
      </div>
    </div>
  `,
})
export class DataToolbarComponent {
  private readonly _destroyRef = inject(DestroyRef);

  protected readonly _searchControl = new FormControl<string>('', { nonNullable: true });

  readonly searchPlaceholder = input<string | undefined>(undefined);
  readonly debounceMs = input<number>(300);
  readonly showReset = input<boolean>(false);
  readonly showRefresh = input<boolean>(true);

  readonly searchChange = output<string>();
  readonly resetClicked = output<void>();
  readonly refresh = output<void>();

  constructor() {
    this._searchControl.valueChanges
      .pipe(
        debounceTime(this.debounceMs()),
        distinctUntilChanged(),
        takeUntilDestroyed(this._destroyRef)
      )
      .subscribe((value) => {
        this.searchChange.emit(value.trim());
      });
  }

  reset(): void {
    this._searchControl.setValue('', { emitEvent: false });
    this.searchChange.emit('');
    this.resetClicked.emit();
  }
}
