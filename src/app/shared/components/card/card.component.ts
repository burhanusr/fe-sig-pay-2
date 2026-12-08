import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

export type CardPadding = 'none' | 'dense' | 'default' | 'relaxed';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="bg-card border-slate-200/80 dark:border-slate-700/80 flex flex-col overflow-hidden rounded-xl border shadow-sm"
      [class.h-full]="fullHeight()"
    >
      @if (title() || subtitle() || icon()) {
        <div
          class="border-slate-200/80 dark:border-slate-700/80 flex items-start justify-between gap-4 border-b px-5 py-4"
        >
          <div class="flex min-w-0 items-center gap-3">
            @if (icon()) {
              <div
                class="bg-primary/10 text-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
              >
                <mat-icon [svgIcon]="icon()!" class="icon-size-5"></mat-icon>
              </div>
            }
            <div class="min-w-0">
              @if (title()) {
                <h3 class="text-default truncate text-base font-bold lg:text-lg">
                  {{ title() }}
                </h3>
              }
              @if (subtitle()) {
                <p class="text-secondary mt-0.5 truncate text-sm">
                  {{ subtitle() }}
                </p>
              }
            </div>
          </div>

          <div class="flex shrink-0 items-center gap-2">
            <ng-content select="[cardActions]"></ng-content>
          </div>
        </div>
      }

      <div class="flex-1" [class]="_bodyPaddingClass()">
        <ng-content></ng-content>
      </div>

      @if (hasFooter()) {
        <div
          class="border-slate-200/80 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-800/60 border-t px-5 py-3"
        >
          <ng-content select="[app-card-footer]"></ng-content>
        </div>
      }
    </div>
  `,
})
export class CardComponent {
  readonly title = input<string | undefined>(undefined);
  readonly subtitle = input<string | undefined>(undefined);
  readonly icon = input<string | undefined>(undefined);
  readonly padding = input<CardPadding>('default');
  readonly fullHeight = input<boolean>(false);
  readonly hasFooter = input<boolean>(false);

  protected readonly _bodyPaddingClass = computed<Record<string, boolean>>(() => {
    const pad = this.padding();
    return {
      'p-0': pad === 'none',
      'p-3': pad === 'dense',
      'p-4': pad === 'default',
      'sm:p-5': pad === 'default',
      'p-5': pad === 'relaxed',
      'sm:p-6': pad === 'relaxed',
    };
  });
}
