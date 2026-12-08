import { ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ButtonColor, ButtonComponent } from '../button/button.component';
import { DialogAction, DialogHeight } from './dialog.types';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-dialog',
  imports: [
    CommonModule,
    ButtonComponent,
    MatIconModule,
    MatTooltipModule,
    ScrollingModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './dialog.component.html',
  styles: [
    `
      ::ng-deep .mat-mdc-dialog-surface {
        padding: 0 !important;
        overflow: hidden !important;
      }
    `,
  ],
})
export class DialogComponent {
  private readonly _dialogRef = inject(MatDialogRef, { optional: true });

  title = input('Dialog');
  icon = input<string>('');
  svgIcon = input<string>('');

  height = input<DialogHeight>('auto');
  headerClass = input('bg-card border-b');
  contentClass = input('flex-1 overflow-y-auto min-h-0 px-5 py-4');
  footerClass = input('bg-card border-t');

  showFooter = input(true);
  showCancel = input(true);
  cancelText = input('Cancel');
  showUnsavedBar = input(false);
  allowFullscreen = input(false);

  unsavedMessage = input('Unsaved changes');
  actions = input<DialogAction[]>([]);

  close = output<void>();
  reset = output<void>();

  isFullscreen = signal(false);
  isAnyActionLoading = computed(() => this.actions().some((a) => a.loading));

  readonly containerClasses = computed(() => {
    if (this.isFullscreen()) {
      // The Material dialog surface is a flex column with an auto-height child, so `h-full`
      // collapses to the content height. Use the viewport height explicitly.
      return 'h-[100dvh] max-h-[100dvh]';
    }

    const h = this.height();
    switch (h) {
      case 'auto':
        return 'h-auto max-h-[90dvh]';
      case 'full':
        return 'h-full max-h-[90dvh]';
      case 'sm':
        return 'h-[420px] max-h-[90dvh]';
      case 'md':
        return 'h-[560px] max-h-[90dvh]';
      case 'lg':
        return 'h-[720px] max-h-[90dvh]';
      default:
        return h ? `${h} max-h-[90dvh]` : 'h-auto max-h-[90dvh]';
    }
  });

  readonly resolvedContentClass = computed(() => {
    const cls = this.contentClass();
    return cls.includes('min-h-') ? cls : `${cls} min-h-0`;
  });

  toggleFullscreen(): void {
    if (!this._dialogRef) return;
    const next = !this.isFullscreen();
    this.isFullscreen.set(next);
    if (next) {
      this._dialogRef.addPanelClass('dialog-fullscreen');
    } else {
      this._dialogRef.removePanelClass('dialog-fullscreen');
    }
  }

  onClose(): void {
    if (!this.isAnyActionLoading()) this.close.emit();
  }

  onReset(): void {
    if (!this.isAnyActionLoading()) this.reset.emit();
  }

  executeAction(action: DialogAction): void {
    if (!action.disabled && !action.loading) action.callback();
  }

  /**
   * Maps DialogAction color to ButtonColor.
   * Handles both legacy Material colors and ButtonColor values.
   */
  getButtonColor(action: DialogAction): ButtonColor {
    const colorMap: Record<string, ButtonColor> = {
      primary: 'primary',
      accent: 'info',
      warn: 'danger',
      // Direct ButtonColor values pass through
      success: 'success',
      warning: 'warning',
      danger: 'danger',
      info: 'info',
      neutral: 'neutral',
    };

    return colorMap[action.color ?? 'primary'] ?? 'primary';
  }
}
