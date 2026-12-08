import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  effect,
  inject,
  input,
  viewChild,
} from '@angular/core';
import lottie, { AnimationItem } from 'lottie-web';

@Component({
  selector: 'app-lottie-icon',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      #container
      [class]="sizeClass()"
      class="inline-flex shrink-0 items-center justify-center"
      aria-hidden="true"
    ></div>
  `,
})
export class LottieIconComponent {
  private readonly _destroyRef = inject(DestroyRef);
  private readonly _container = viewChild<ElementRef<HTMLDivElement>>('container');
  private _animation: AnimationItem | null = null;

  readonly name = input<string | undefined>(undefined);
  readonly src = input<string | undefined>(undefined);
  readonly sizeClass = input<string>('w-8 h-8');
  readonly loop = input<boolean>(true);
  readonly autoplay = input<boolean>(true);

  constructor() {
    effect(() => {
      const containerEl = this._container()?.nativeElement;
      const path = this._resolvePath();
      const loop = this.loop();
      const autoplay = this.autoplay();

      if (!containerEl || !path) {
        return;
      }

      this._destroyAnimation();

      this._animation = lottie.loadAnimation({
        container: containerEl,
        renderer: 'svg',
        loop,
        autoplay,
        path,
      });
    });

    this._destroyRef.onDestroy(() => {
      this._destroyAnimation();
    });
  }

  private _resolvePath(): string | null {
    const explicitSrc = this.src();
    if (explicitSrc) {
      return explicitSrc;
    }

    const iconName = this.name();
    if (iconName) {
      return iconName.endsWith('.json') ? `/lottie/${iconName}` : `/lottie/${iconName}.json`;
    }

    return null;
  }

  private _destroyAnimation(): void {
    if (this._animation) {
      this._animation.destroy();
      this._animation = null;
    }
  }
}
