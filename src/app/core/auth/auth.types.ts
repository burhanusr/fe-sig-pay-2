export type UserRole = 'super_admin' | 'operator' | 'viewer';

export type AuthPermission =
  | 'tenants.view'
  | 'tenants.manage'
  | 'vendors.view'
  | 'vendors.manage'
  | 'payments.view'
  | 'payments.create_demo'
  | 'payments.reconcile'
  | 'webhooks.view'
  | 'webhooks.retry';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  permissions: AuthPermission[];
  authProvider: string;
  lastLoginAt: string | null;
}

export interface CaptchaChallenge {
  captchaId: string;
  imageDataUri: string;
  expiresInSeconds: number;
}

export interface SsoStatus {
  activeProvider: string;
  ssoEnabled: boolean;
  ssoLoginUrl: string | null;
}

export interface LoginPayload {
  email: string;
  password: string;
  captchaId: string;
  captchaCode: string;
}

export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: AuthUser;
}
