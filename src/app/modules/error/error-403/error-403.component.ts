import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonComponent } from 'app/shared/components/button/button.component';
import { CardComponent } from 'app/shared/components/card/card.component';
import { LottieIconComponent } from 'app/shared/components/lottie-icon/lottie-icon.component';

@Component({
  selector: 'error-403',
  standalone: true,
  templateUrl: './error-403.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CardComponent, ButtonComponent, LottieIconComponent],
})
export class Error403Component {
  private readonly _router = inject(Router);

  goToDashboard(): void {
    void this._router.navigate(['/admin/dashboard']);
  }
}
