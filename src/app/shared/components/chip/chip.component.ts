import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  ViewEncapsulation,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { AppColorUtils } from 'app/shared/utils/color.util';

export type ChipVariant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'custom';
export type ChipSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-chip',
  templateUrl: './chip.component.html',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
})
export class ChipComponent {
  readonly variant = input<ChipVariant>('default');
  readonly size = input<ChipSize>('md');
  readonly customClass = input<string>('');
  readonly color = input<string | undefined>(undefined);
  readonly bgColor = input<string | undefined>(undefined);
  readonly textColor = input<string | undefined>(undefined);
  readonly borderColor = input<string | undefined>(undefined);
  readonly removable = input<boolean>(false);
  readonly disabled = input<boolean>(false);

  readonly removed = output<void>();

  protected readonly chipClasses = computed(() => {
    const baseClasses =
      'inline-flex items-center justify-center rounded-full border font-semibold white-space-nowrap transition-all duration-200 gap-1.5';
    const sizeClasses = {
      sm: 'px-2 py-0.5 text-sm leading-4',
      md: 'px-2.5 py-0.5 text-md leading-5',
      lg: 'px-3 py-1 text-base leading-6',
    };
    const stateClasses = [
      this.removable() ? 'pr-1' : '',
      this.disabled() ? 'opacity-50 cursor-not-allowed pointer-events-none' : '',
    ];

    return `${baseClasses} ${sizeClasses[this.size()]} ${stateClasses.join(' ')} ${this.customClass()}`.trim();
  });

  protected readonly removeIconSizeClass = computed(() => {
    const iconSizes: Record<ChipSize, string> = {
      sm: 'icon-size-3',
      md: 'icon-size-3.5',
      lg: 'icon-size-4',
    };
    return iconSizes[this.size()];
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

  onRemove(event: MouseEvent): void {
    event.stopPropagation();
    if (!this.disabled()) {
      this.removed.emit();
    }
  }
}
