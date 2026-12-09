import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { RouterModule } from '@angular/router';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-page-header',
  imports: [CommonModule, RouterModule, MatIconModule, MatTabsModule],
  templateUrl: './page-header.component.html',
  host: {
    class: 'block shrink-0',
  },
})
export class PageHeaderComponent {
  /** Page title */
  title = input<string>('');

  /** Page subtitle / description */
  subtitle = input<string>('');

  /**
   * Optional custom classes for the inner header content container.
   * Allows aligning header actions with constrained page content (e.g. 'max-w-4xl mx-auto').
   */
  contentClass = input<string>('');
}
