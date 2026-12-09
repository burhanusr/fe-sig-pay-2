import { booleanAttribute, ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-page-content',
  templateUrl: './page-content.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      flex: 1 1 auto;
      min-width: 0;
      min-height: 0;
      overflow: auto;
    }
  `,
})
export class PageContentComponent {
  /** Stretch the content wrapper to the remaining page height so children can use `flex-1`. */
  fill = input(false, { transform: booleanAttribute });

  /**
   * Optional custom classes for the inner content container.
   * Useful for constraining and centering page content (e.g. 'max-w-4xl mx-auto').
   */
  contentClass = input<string>('');
}
