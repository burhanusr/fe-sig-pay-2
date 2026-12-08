export interface ColorStyles {
  name: string;
  bgColor: string;
  textColor: string;
  borderColor: string;
}

export type AppColor =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'maroon'
  | 'brown'
  | 'olive'
  | 'teal'
  | 'navy'
  | 'red'
  | 'orange'
  | 'yellow'
  | 'lime'
  | 'green'
  | 'cyan'
  | 'blue'
  | 'purple'
  | 'magenta'
  | 'pink'
  | 'apricot'
  | 'beige'
  | 'mint'
  | 'lavender'
  | 'gray';

export class AppColorUtils {
  static readonly SEMANTIC_VARIANTS = [
    'primary',
    'secondary',
    'success',
    'warning',
    'danger',
    'info',
  ];

  static readonly COLORS: Record<AppColor, ColorStyles> = {
    // Semantic Variants
    primary: {
      name: 'Primary',
      bgColor: '#eff4f2',
      textColor: '#0E855D',
      borderColor: '#a0beaf',
    },

    secondary: {
      name: 'Secondary',
      bgColor: '#faf5ff',
      textColor: '#7e22ce',
      borderColor: '#d8b4fe',
    },

    success: {
      name: 'Success',
      bgColor: '#f0fdf4',
      textColor: '#15803d',
      borderColor: '#4ade80',
    },

    warning: {
      name: 'Warning',
      bgColor: '#fffbeb',
      textColor: '#b45309',
      borderColor: '#fcd34d',
    },

    danger: {
      name: 'Danger',
      bgColor: '#fff1f2',
      textColor: '#be123c',
      borderColor: '#fda4af',
    },

    info: {
      name: 'Info',
      bgColor: '#eff6ff',
      textColor: '#1d4ed8',
      borderColor: '#93c5fd',
    },

    // Palette Colors
    maroon: { name: 'Maroon', bgColor: '#ffd5d5', textColor: '#800000', borderColor: '#e08080' },
    brown: { name: 'Brown', bgColor: '#f5dfc0', textColor: '#6b3a00', borderColor: '#c48a3a' },
    olive: { name: 'Olive', bgColor: '#e8e8a0', textColor: '#4a4a00', borderColor: '#909020' },
    teal: { name: 'Teal', bgColor: '#b8ece6', textColor: '#1a5550', borderColor: '#469990' },
    navy: { name: 'Navy', bgColor: '#c0c8f0', textColor: '#000060', borderColor: '#4050b0' },
    red: { name: 'Red', bgColor: '#ffc0cc', textColor: '#900020', borderColor: '#e04060' },
    orange: { name: 'Orange', bgColor: '#ffd8b8', textColor: '#903000', borderColor: '#e07030' },
    yellow: { name: 'Yellow', bgColor: '#fff0a0', textColor: '#6a5600', borderColor: '#c8a800' },
    lime: { name: 'Lime', bgColor: '#d8f5a0', textColor: '#2e5000', borderColor: '#70b020' },
    green: { name: 'Green', bgColor: '#b8edc0', textColor: '#0e4a1a', borderColor: '#2a9040' },
    cyan: { name: 'Cyan', bgColor: '#a8ecf8', textColor: '#005a6a', borderColor: '#20a8c8' },
    blue: { name: 'Blue', bgColor: '#b8ccf5', textColor: '#102080', borderColor: '#3060c8' },
    purple: { name: 'Purple', bgColor: '#dcc8f8', textColor: '#380890', borderColor: '#7840d0' },
    magenta: { name: 'Magenta', bgColor: '#f8c0f0', textColor: '#800050', borderColor: '#d030b0' },
    pink: { name: 'Pink', bgColor: '#ffc0dc', textColor: '#800040', borderColor: '#d04080' },
    apricot: { name: 'Apricot', bgColor: '#ffd8c0', textColor: '#7a3010', borderColor: '#d07840' },
    beige: { name: 'Beige', bgColor: '#f0e8c8', textColor: '#5a4820', borderColor: '#b09050' },
    mint: { name: 'Mint', bgColor: '#a8f0cc', textColor: '#0a4a30', borderColor: '#20b870' },
    lavender: {
      name: 'Lavender',
      bgColor: '#d8c8f8',
      textColor: '#380880',
      borderColor: '#8060d0',
    },
    gray: { name: 'Gray', bgColor: '#d8d8d8', textColor: '#303030', borderColor: '#909090' },
  };

  static getColorStyles(color: string | undefined | null): ColorStyles {
    if (!color) return this.COLORS['gray'];
    return this.COLORS[color as AppColor] || this.COLORS['gray'];
  }

  static getTailwindBorderClass(color: string | undefined | null): string {
    if (!color) return 'border-gray-500';
    return `border-${color}-500`;
  }
}
