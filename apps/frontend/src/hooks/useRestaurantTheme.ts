'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  restaurantThemes,
  RestaurantThemeName,
  RestaurantTheme,
  getThemeCSSVariables,
  DEFAULT_RESTAURANT_THEME,
} from '@/lib/theme/restaurant-colors';

const STORAGE_KEY = 'novapoint-restaurant-theme';

interface UseRestaurantThemeReturn {
  theme: RestaurantThemeName;
  themeConfig: RestaurantTheme;
  setTheme: (theme: RestaurantThemeName) => void;
  availableThemes: Array<{ name: RestaurantThemeName; config: RestaurantTheme }>;
  applyTheme: () => void;
}

/**
 * Hook for managing restaurant theme
 */
export function useRestaurantTheme(): UseRestaurantThemeReturn {
  const [theme, setThemeState] = useState<RestaurantThemeName>(DEFAULT_RESTAURANT_THEME);

  // Load saved theme on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const savedTheme = localStorage.getItem(STORAGE_KEY) as RestaurantThemeName | null;
    if (savedTheme && restaurantThemes[savedTheme]) {
      setThemeState(savedTheme);
    }
  }, []);

  // Apply CSS variables when theme changes
  const applyTheme = useCallback(() => {
    if (typeof document === 'undefined') return;
    
    const variables = getThemeCSSVariables(theme);
    const root = document.documentElement;
    
    Object.entries(variables).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
  }, [theme]);

  // Apply theme on change
  useEffect(() => {
    applyTheme();
  }, [applyTheme]);

  // Set theme and persist
  const setTheme = useCallback((newTheme: RestaurantThemeName) => {
    if (!restaurantThemes[newTheme]) return;
    
    setThemeState(newTheme);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, newTheme);
    }
  }, []);

  // Get current theme config
  const themeConfig = restaurantThemes[theme];

  // List all available themes
  const availableThemes = Object.entries(restaurantThemes).map(([name, config]) => ({
    name: name as RestaurantThemeName,
    config,
  }));

  return {
    theme,
    themeConfig,
    setTheme,
    availableThemes,
    applyTheme,
  };
}

export default useRestaurantTheme;
