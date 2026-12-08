import { animate, AnimationEvent, style, transition, trigger } from '@angular/animations';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FuseAlertComponent } from '@fuse/components/alert';
import { ToastrService } from './toastr.service';

@Component({
  selector: 'app-toastr',
  imports: [FuseAlertComponent],
  templateUrl: './toastr.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    trigger('slideIn', [
      transition(':enter', [
        style({
          transform: 'translateX(100%)',
          opacity: 0,
        }),
        animate(
          '300ms cubic-bezier(0.4, 0, 0.2, 1)',
          style({
            transform: 'translateX(0)',
            opacity: 1,
          })
        ),
      ]),
    ]),
    trigger('fadeOut', [
      transition(':leave', [
        animate(
          '200ms ease-out',
          style({
            opacity: 0,
            transform: 'translateX(50%) scale(0.95)',
          })
        ),
      ]),
    ]),
  ],
  styles: [
    `
      .toast-wrapper {
        transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      }

      .toast-wrapper:hover {
        transform: scale(1.02);
      }

      .toast-wrapper.paused {
        filter: brightness(1.05);
      }

      :host ::ng-deep fuse-alert {
        box-shadow:
          0 10px 25px -5px rgba(0, 0, 0, 0.1),
          0 8px 10px -6px rgba(0, 0, 0, 0.1);
        transition: box-shadow 0.3s ease;
      }

      :host ::ng-deep fuse-alert:hover {
        box-shadow:
          0 20px 35px -5px rgba(0, 0, 0, 0.15),
          0 10px 15px -6px rgba(0, 0, 0, 0.15);
      }
    `,
  ],
})
export class ToastrComponent {
  readonly toastr = inject(ToastrService);

  onAnimationDone(event: AnimationEvent, id: number): void {
    if (event.toState === 'void') {
      this.toastr.finalRemove(id);
    }
  }

  onMouseEnter(id: number): void {
    this.toastr.pause(id);
  }

  onMouseLeave(id: number): void {
    this.toastr.resume(id);
  }
}
