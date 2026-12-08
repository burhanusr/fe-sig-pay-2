import { ButtonColor, ButtonVariant } from '../button/button.component';

export type DialogHeight = 'auto' | 'full' | 'sm' | 'md' | 'lg' | string;

export interface DialogData<T> {
  payload: T;
}

export interface DialogAction {
  id: string;
  label: string;

  color?: ButtonColor | 'primary' | 'accent' | 'warn';
  variant?: ButtonVariant;

  icon?: string;
  svgIcon?: string;

  class?: string;

  disabled?: boolean;
  loading?: boolean;

  callback: () => void;
}
