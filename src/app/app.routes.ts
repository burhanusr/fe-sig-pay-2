import { Route } from '@angular/router';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { NoAuthGuard } from 'app/core/auth/guards/noAuth.guard';
import { PermissionGuard } from 'app/core/auth/guards/permission.guard';
import { LayoutComponent } from 'app/layout/layout.component';

export const appRoutes: Route[] = [
  { path: '', pathMatch: 'full', redirectTo: 'admin/dashboard' },
  { path: 'signed-in-redirect', pathMatch: 'full', redirectTo: 'admin/dashboard' },

  // Guest Auth Routes
  {
    path: '',
    canActivate: [NoAuthGuard],
    canActivateChild: [NoAuthGuard],
    component: LayoutComponent,
    data: {
      layout: 'empty',
    },
    children: [
      {
        path: 'sign-in',
        loadChildren: () => import('app/modules/auth/sign-in/sign-in.routes'),
      },
    ],
  },

  // AdminPortal Routes
  {
    path: 'admin',
    canActivate: [AuthGuard],
    canActivateChild: [AuthGuard, PermissionGuard],
    component: LayoutComponent,
    data: {
      layout: 'classic',
    },
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadChildren: () => import('app/modules/admin/dashboard/dashboard.routes'),
      },
      {
        path: 'vendors',
        data: { permission: 'vendors.view' },
        loadChildren: () => import('app/modules/admin/vendors/vendors.routes'),
      },
      {
        path: 'tenants',
        data: { permission: 'tenants.view' },
        loadChildren: () => import('app/modules/admin/tenants/tenants.routes'),
      },
      {
        path: 'payments',
        data: { permission: 'payments.view' },
        loadChildren: () => import('app/modules/admin/payments/payments.routes'),
      },
      {
        path: 'webhooks',
        data: { permission: 'webhooks.view' },
        loadChildren: () => import('app/modules/admin/webhooks/webhooks.routes'),
      },
    ],
  },

  // Error Routes
  {
    path: 'error',
    component: LayoutComponent,
    data: {
      layout: 'empty',
    },
    children: [
      {
        path: '403',
        loadChildren: () => import('app/modules/error/error-403/error-403.routes'),
      },
      {
        path: '404',
        loadChildren: () => import('app/modules/error/error-404/error-404.routes'),
      },
    ],
  },

  // Fallback
  { path: '**', redirectTo: 'error/404' },
];
