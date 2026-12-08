import { inject } from '@angular/core';
import { CanActivateChildFn, CanActivateFn, Router } from '@angular/router';
import { AuthService } from 'app/core/auth/auth.service';
import { AuthPermission } from 'app/core/auth/auth.types';

export const PermissionGuard: CanActivateFn | CanActivateChildFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const requiredPermission = route.data?.['permission'] as AuthPermission | undefined;
  if (!requiredPermission || authService.hasPermission(requiredPermission)) {
    return true;
  }

  return router.parseUrl('/error/403');
};
