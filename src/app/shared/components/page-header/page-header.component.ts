import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

export interface PageBreadcrumb {
  label: string;
  link?: string;
}

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [MatIconModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header
      class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div class="min-w-0">
        @if (breadcrumbs().length > 0) {
          <nav
            aria-label="Breadcrumb"
            class="text-secondary mb-1.5 flex flex-wrap items-center gap-1.5 text-sm"
          >
            @for (
              crumb of breadcrumbs();
              track crumb.label;
              let isLast = $last
            ) {
              @if (crumb.link && !isLast) {
                <a
                  [routerLink]="crumb.link"
                  class="transition-colors hover:text-primary"
                >
                  {{ crumb.label }}
                </a>
              } @else {
                <span
                  [class.text-default]="isLast"
                  [class.font-medium]="isLast"
                >
                  {{ crumb.label }}
                </span>
              }
              @if (!isLast) {
                <mat-icon
                  svgIcon="heroicons_mini:chevron-right"
                  class="text-hint icon-size-4"
                ></mat-icon>
              }
            }
          </nav>
        }

        <h2
          class="text-default truncate text-xl font-bold tracking-tight lg:text-2xl"
        >
          {{ title() }}
        </h2>

        @if (subtitle()) {
          <p class="text-secondary mt-1 text-sm">
            {{ subtitle() }}
          </p>
        }
      </div>

      <div class="flex shrink-0 flex-wrap items-center gap-2">
        <ng-content></ng-content>
      </div>
    </header>
  `,
})
export class PageHeaderComponent {
  readonly title = input.required<string>();
  readonly subtitle = input<string | undefined>(undefined);
  readonly breadcrumbs = input<PageBreadcrumb[]>([]);
}
