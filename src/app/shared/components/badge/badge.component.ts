import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { AppColorUtils } from 'app/shared/utils/color.util';

export type BadgeVariant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'custom';

export type BadgeSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-badge',
  templateUrl: './badge.component.html',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BadgeComponent {
  readonly variant = input<BadgeVariant>('default');
  readonly size = input<BadgeSize>('md');
  readonly customClass = input<string>('');
  readonly color = input<string | undefined>(undefined);
  readonly bgColor = input<string | undefined>(undefined);
  readonly textColor = input<string | undefined>(undefined);
  readonly borderColor = input<string | undefined>(undefined);

  protected readonly badgeClasses = computed(() => {
    const baseClasses =
      'flex items-center w-fit justify-center rounded-full border font-semibold whitespace-nowrap transition-all duration-200';
    const sizeClasses = {
      sm: 'px-2 py-0.5 text-sm leading-4',
      md: 'px-2.5 py-0.5 text-md leading-5',
      lg: 'px-3 py-1 text-base leading-6',
    };

    return `${baseClasses} ${sizeClasses[this.size()]} ${this.customClass()}`.trim();
  });

  protected readonly styles = computed(() => {
    const variant = this.variant();
    const activeColor = variant === 'custom' ? this.color() : variant;

    if (activeColor && activeColor !== 'default') {
      return AppColorUtils.getColorStyles(activeColor);
    }

    // Default variant or fallback
    return {
      bgColor: this.bgColor() || '#f4f4f5',
      textColor: this.textColor() || '#18181b',
      borderColor: this.borderColor() || '#d4d4d8',
    };
  });
}
