import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterOutlet } from '@angular/router';
import { FuseLoadingBarComponent } from '@fuse/components/loading-bar';
import { FuseNavigationService, FuseVerticalNavigationComponent } from '@fuse/components/navigation';
import { FuseConfigService } from '@fuse/services/config';
import { FuseMediaWatcherService } from '@fuse/services/media-watcher';
import { NavigationService } from 'app/core/navigation/navigation.service';
import { UserComponent } from 'app/layout/common/user/user.component';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

@Component({
  selector: 'classic-layout',
  standalone: true,
  templateUrl: './classic.component.html',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FuseLoadingBarComponent,
    FuseVerticalNavigationComponent,
    MatButtonModule,
    MatIconModule,
    UserComponent,
    RouterOutlet,
  ],
})
export class ClassicLayoutComponent {
  private readonly _fuseConfigService = inject(FuseConfigService);
  private readonly _fuseMediaWatcherService = inject(FuseMediaWatcherService);
  private readonly _fuseNavigationService = inject(FuseNavigationService);
  private readonly _navigationService = inject(NavigationService);

  readonly navigation = this._navigationService.navigation;
  readonly isScreenSmall = toSignal(
    this._fuseMediaWatcherService.onMediaChange$.pipe(
      map(({ matchingAliases }) => !matchingAliases.includes('md'))
    ),
    { initialValue: false }
  );
  readonly currentScheme = toSignal(
    this._fuseConfigService.config$.pipe(map((config) => config.scheme)),
    { initialValue: 'light' as const }
  );
  readonly isDark = computed(() => this.currentScheme() === 'dark');

  get currentYear(): number {
    return new Date().getFullYear();
  }

  toggleNavigation(name: string): void {
    const navigation =
      this._fuseNavigationService.getComponent<FuseVerticalNavigationComponent>(name);
    navigation?.toggle();
  }

  toggleScheme(): void {
    this._fuseConfigService.config = {
      scheme: this.isDark() ? 'light' : 'dark',
    };
  }
}
