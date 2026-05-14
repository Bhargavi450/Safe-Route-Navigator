// SafeRoute Color Palette
export const COLORS = {
  // Primary Navy - Trust & Calm
  navyPrimary: '#0D1B2A',
  navyLight: '#1a2a3a',
  navyDark: '#050f1a',

  // Emergency Red - Urgency & Alert
  dangerRed: '#E63946',
  dangerRedLight: '#f5686b',
  dangerRedDark: '#c92f37',

  // Safe Green - Safety & Positive
  safeGreen: '#2DC653',
  safeGreenLight: '#4ee66f',
  safeGreenDark: '#1fa03b',

  // Warning Yellow - Caution
  warningYellow: '#ffd700',
  warningYellowLight: '#ffea4d',
  warningYellowDark: '#d4a700',

  // Neutral
  white: '#ffffff',
  offWhite: '#fafafa',
  gray100: '#f5f5f5',
  gray200: '#e5e5e5',
  gray300: '#d4d4d4',
  gray400: '#a0a0a0',
  gray500: '#808080',
  gray700: '#404040',
  gray800: '#2a2a2a',
  gray900: '#1a1a1a',
  black: '#0a0a0a',
};

// Safety Status Colors
export const SAFETY_COLORS = {
  safe: {
    bg: 'bg-green-900/30',
    border: 'border-green-700/50',
    text: 'text-green-300',
    hex: COLORS.safeGreen,
  },
  caution: {
    bg: 'bg-yellow-900/30',
    border: 'border-yellow-700/50',
    text: 'text-yellow-300',
    hex: COLORS.warningYellow,
  },
  danger: {
    bg: 'bg-red-900/30',
    border: 'border-red-700/50',
    text: 'text-red-300',
    hex: COLORS.dangerRed,
  },
};

// Utility functions
export function getSafetyColor(status: 'safe' | 'caution' | 'danger') {
  return SAFETY_COLORS[status];
}

export function getStatusLabel(status: 'safe' | 'caution' | 'danger'): string {
  const labels = {
    safe: 'Safe Area',
    caution: 'Caution Zone',
    danger: 'Danger Zone',
  };
  return labels[status];
}
