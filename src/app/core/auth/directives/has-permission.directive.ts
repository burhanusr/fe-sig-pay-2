import { Directive, TemplateRef, ViewContainerRef, effect, inject, input } from '@angular/core';
import { AuthService } from 'app/core/auth/auth.service';
import { AuthPermission } from 'app/core/auth/auth.types';

@Directive({
  selector: '[appHasPermission]',
  standalone: true,
})
export class HasPermissionDirective {
  private readonly _authService = inject(AuthService);
  private readonly _templateRef = inject(TemplateRef<unknown>);
  private readonly _viewContainer = inject(ViewContainerRef);
  private _hasView = false;

  readonly appHasPermission = input.required<AuthPermission | string>();

  constructor() {
    effect(() => {
      const allowed = this._authService.hasPermission(this.appHasPermission());

      if (allowed && !this._hasView) {
        this._viewContainer.createEmbeddedView(this._templateRef);
        this._hasView = true;
      } else if (!allowed && this._hasView) {
        this._viewContainer.clear();
        this._hasView = false;
      }
    });
  }
}
