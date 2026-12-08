import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  ViewEncapsulation,
} from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';

/**
 * Button variant types for design system
 * - default: Primary filled button
 * - secondary: Secondary filled button
 * - outline: Outlined button with border
 * - ghost: Minimal transparent button
 * - link: Text-only button without background
 * - destructive: Danger/warning button for destructive actions
 */
export type ButtonVariant = 'default' | 'secondary' | 'outline' | 'ghost' | 'link' | 'destructive';

/**
 * Semantic color types
 * - primary: Brand primary color
 * - success: Success/positive actions
 * - warning: Warning/caution actions
 * - danger: Destructive/error actions
 * - info: Informational actions
 * - neutral: Neutral/secondary actions
 */
export type ButtonColor = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

/**
 * Button size variants (shadcn scale)
 * - xs: Extra small button (24px height)
 * - sm: Small button (28px height)
 * - default: Default button (32px height)
 * - lg: Large button (36px height)
 * - icon: Icon-only button, default size (square, 32px)
 * - icon-xs: Icon-only button, extra small (square, 24px)
 * - icon-sm: Icon-only button, small (square, 28px)
 * - icon-lg: Icon-only button, large (square, 36px)
 */
export type ButtonSize =
  | 'xs'
  | 'sm'
  | 'default'
  | 'lg'
  | 'icon'
  | 'icon-xs'
  | 'icon-sm'
  | 'icon-lg';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-button',
  imports: [CommonModule, MatTooltipModule],
  templateUrl: './button.component.html',
  styleUrl: './button.component.scss',
  encapsulation: ViewEncapsulation.None,
  host: {
    // The host is an inline custom element; without this the inner `w-full` button has no width to fill.
    '[style.display]': "fullWidth() ? 'block' : null",
  },
})
export class ButtonComponent {
  // =========================================================================
  // Input Signals
  // =========================================================================

  /**
   * Button variant (determines visual style)
   * Default: 'default'
   */
  variant = input<ButtonVariant>('default');

  /**
   * Semantic color (overrides variant's default color if provided)
   * Default: null (uses variant's default color)
   */
  color = input<ButtonColor | null>(null);

  /**
   * Button size
   * Default: 'default' (32px height)
   */
  size = input<ButtonSize>('default');

  /**
   * Icon position relative to text content
   * Default: 'left'
   */
  iconPosition = input<'left' | 'right'>('left');

  /**
   * Whether the button has an icon
   * Default: false
   */
  hasIcon = input<boolean>(false);

  /**
   * Button type attribute
   * Default: 'button'
   */
  type = input<'button' | 'submit' | 'reset'>('button');

  /**
   * Disabled state
   * Default: false
   */
  disabled = input<boolean>(false);

  /**
   * Full width button (takes 100% of container width)
   * Default: false
   */
  fullWidth = input<boolean>(false);

  /**
   * Shadow elevation for the button
   * - none: No shadow
   * - sm: Small shadow
   * - md: Medium shadow (default for elevated buttons)
   * - lg: Large shadow
   * - xl: Extra large shadow
   * Default: 'none'
   */
  shadow = input<'none' | 'sm' | 'md' | 'lg' | 'xl'>('none');

  /**
   * Custom CSS classes to add to the button
   * Useful for adding custom Tailwind classes like shadows, hover effects, etc.
   * Example: "shadow-lg hover:shadow-xl"
   */
  customClass = input<string>('');

  /**
   * Loading state - shows spinner and disables button
   * Default: false
   */
  loading = input<boolean>(false);

  /**
   * Accessibility label for screen readers
   */
  ariaLabel = input<string | null>(null);

  /**
   * Expanded state announced to screen readers, for buttons that open a popup.
   * Null omits the attribute.
   */
  ariaExpanded = input<boolean | null>(null);

  /**
   * Type of popup the button opens (e.g. 'dialog'). Null omits the attribute.
   */
  ariaHasPopup = input<'dialog' | 'menu' | 'listbox' | null>(null);

  /**
   * Tooltip
   */
  tooltip = input<string | null>(null);

  // =========================================================================
  // Output Signals
  // =========================================================================

  /**
   * Emitted when button is clicked
   */
  buttonClick = output<MouseEvent>();

  // =========================================================================
  // Internal Methods
  // =========================================================================

  /**
   * Handle button click event
   */
  onButtonClick(event: MouseEvent): void {
    if (!this.disabled() && !this.loading()) {
      this.buttonClick.emit(event);
    }
  }

  /**
   * Get the effective color based on variant and color input
   * Returns the color to be used for styling
   */
  getEffectiveColor(): ButtonColor {
    // If color is explicitly provided, use it
    if (this.color()) {
      return this.color()!;
    }

    // Otherwise, return variant's default color
    const variantColorMap: Record<ButtonVariant, ButtonColor> = {
      default: 'primary',
      secondary: 'neutral',
      outline: 'primary',
      ghost: 'neutral',
      link: 'primary',
      destructive: 'danger',
    };

    return variantColorMap[this.variant()];
  }

  /**
   * Get CSS classes for the button
   */
  getButtonClasses(): string[] {
    const classes: string[] = [];

    // Variant class
    classes.push(`btn-variant-${this.variant()}`);

    // Color class
    classes.push(`btn-color-${this.getEffectiveColor()}`);

    // Size class
    classes.push(`btn-size-${this.size()}`);

    // Icon classes
    if (this.hasIcon() && !this.isIconOnly()) {
      if (this.iconPosition() === 'left') {
        classes.push('btn-has-icon-left');
      } else {
        classes.push('btn-has-icon-right');
      }
    }

    // Shadow class
    if (this.shadow() !== 'none') {
      classes.push(`btn-shadow-${this.shadow()}`);
    }

    // Full width class
    if (this.fullWidth()) {
      classes.push('btn-full-width');
    }

    // Loading class
    if (this.loading()) {
      classes.push('btn-loading');
    }

    // Custom classes
    if (this.customClass()) {
      classes.push(this.customClass());
    }

    return classes;
  }

  /**
   * Check if button should show icon only (no text content)
   * True for the base icon size and all icon size variants (icon-xs, icon-sm, icon-lg)
   */
  isIconOnly(): boolean {
    return this.size().startsWith('icon');
  }
}
