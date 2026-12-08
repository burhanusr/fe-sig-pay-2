import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { Router } from '@angular/router';
import { AuthService } from 'app/core/auth/auth.service';
import { BadgeComponent } from 'app/shared/components/badge/badge.component';

@Component({
  selector: 'user',
  standalone: true,
  templateUrl: './user.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    MatMenuModule,
    BadgeComponent,
  ],
})
export class UserComponent {
  private readonly _authService = inject(AuthService);
  private readonly _router = inject(Router);

  readonly showAvatar = input<boolean>(true);
  readonly user = this._authService.currentUser;
  readonly roleBadgeColor = computed(() => {
    switch (this.user()?.role) {
      case 'super_admin':
        return 'info';
      case 'operator':
        return 'success';
      default:
        return 'neutral';
    }
  });

  signOut(): void {
    this._authService.signOut().subscribe(() => {
      void this._router.navigate(['/sign-in']);
    });
  }
}
