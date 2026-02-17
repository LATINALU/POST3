/**
 * Restaurant Color Themes
 * Professional color palettes for different restaurant styles
 */

export const restaurantThemes = {
  // TEMA ELEGANTE (Restaurante fino)
  elegant: {
    name: 'Elegante',
    description: 'Para restaurantes finos y sofisticados',
    primary: '#1a365d',
    secondary: '#c53030',
    accent: '#d69e2e',
    background: '#f7fafc',
    surface: '#ffffff',
    text: '#2d3748',
    textMuted: '#718096',
    success: '#38a169',
    warning: '#d69e2e',
    error: '#e53e3e',
    table: {
      available: '#38a169',
      occupied: '#c53030',
      reserved: '#d69e2e',
      cleaning: '#718096',
    },
  },

  // TEMA VIBRANTE (Restaurante moderno)
  vibrant: {
    name: 'Vibrante',
    description: 'Para restaurantes modernos y casuales',
    primary: '#5a67d8',
    secondary: '#ed8936',
    accent: '#48bb78',
    background: '#fef5e7',
    surface: '#fffaf0',
    text: '#4a5568',
    textMuted: '#718096',
    success: '#48bb78',
    warning: '#ed8936',
    error: '#f56565',
    table: {
      available: '#48bb78',
      occupied: '#ed8936',
      reserved: '#5a67d8',
      cleaning: '#a0aec0',
    },
  },

  // TEMA OSCURO (Restaurante lounge/bar)
  dark: {
    name: 'Oscuro',
    description: 'Para lounges, bares y ambientes nocturnos',
    primary: '#2d3748',
    secondary: '#ecc94b',
    accent: '#68d391',
    background: '#1a202c',
    surface: '#2d3748',
    text: '#e2e8f0',
    textMuted: '#a0aec0',
    success: '#68d391',
    warning: '#ecc94b',
    error: '#fc8181',
    table: {
      available: '#68d391',
      occupied: '#fc8181',
      reserved: '#ecc94b',
      cleaning: '#718096',
    },
  },

  // TEMA MEXICANO (Restaurante mexicano)
  mexican: {
    name: 'Mexicano',
    description: 'Colores vibrantes tradicionales mexicanos',
    primary: '#c41e3a',
    secondary: '#228b22',
    accent: '#ffd700',
    background: '#fef9e7',
    surface: '#ffffff',
    text: '#2d3748',
    textMuted: '#718096',
    success: '#228b22',
    warning: '#ffd700',
    error: '#c41e3a',
    table: {
      available: '#228b22',
      occupied: '#c41e3a',
      reserved: '#ffd700',
      cleaning: '#a0aec0',
    },
  },

  // TEMA MINIMALISTA (Fast food / Quick service)
  minimal: {
    name: 'Minimalista',
    description: 'Limpio y rápido, ideal para comida rápida',
    primary: '#000000',
    secondary: '#ff6b35',
    accent: '#00d4aa',
    background: '#fafafa',
    surface: '#ffffff',
    text: '#1a1a1a',
    textMuted: '#666666',
    success: '#00d4aa',
    warning: '#ffb347',
    error: '#ff6b6b',
    table: {
      available: '#00d4aa',
      occupied: '#ff6b35',
      reserved: '#ffb347',
      cleaning: '#cccccc',
    },
  },
} as const;

export type RestaurantThemeName = keyof typeof restaurantThemes;
export type RestaurantTheme = (typeof restaurantThemes)[RestaurantThemeName];

/**
 * Get CSS variables from theme
 */
export function getThemeCSSVariables(themeName: RestaurantThemeName): Record<string, string> {
  const theme = restaurantThemes[themeName];
  
  return {
    '--restaurant-primary': theme.primary,
    '--restaurant-secondary': theme.secondary,
    '--restaurant-accent': theme.accent,
    '--restaurant-background': theme.background,
    '--restaurant-surface': theme.surface,
    '--restaurant-text': theme.text,
    '--restaurant-text-muted': theme.textMuted,
    '--restaurant-success': theme.success,
    '--restaurant-warning': theme.warning,
    '--restaurant-error': theme.error,
    '--restaurant-table-available': theme.table.available,
    '--restaurant-table-occupied': theme.table.occupied,
    '--restaurant-table-reserved': theme.table.reserved,
    '--restaurant-table-cleaning': theme.table.cleaning,
  };
}

/**
 * Get table status color from theme
 */
export function getTableStatusColor(
  status: 'available' | 'occupied' | 'reserved' | 'cleaning',
  themeName: RestaurantThemeName = 'elegant'
): string {
  return restaurantThemes[themeName].table[status];
}

/**
 * Default theme
 */
export const DEFAULT_RESTAURANT_THEME: RestaurantThemeName = 'elegant';
