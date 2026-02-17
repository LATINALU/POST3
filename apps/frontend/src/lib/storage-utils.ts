/**
 * Storage Utilities for NovaPoint POS
 * 
 * Helpers to manage localStorage, clear stale data, and reset stores.
 */

// Keys used by Zustand stores
export const STORAGE_KEYS = {
  RESTAURANT: 'novapoint-restaurant',
  RESTAURANT_V2_OLD: 'novapoint-restaurant-v2', // Legacy key to clean up
  INVENTORY: 'novapoint-inventory',
  AUTH: 'novapoint-auth',
  MULTI_AUTH: 'novapoint-multi-auth',
  BUSINESS_TYPES: 'novapoint-business-types',
} as const;

/**
 * Clear legacy V2 restaurant store from localStorage
 * Call this on app initialization to clean up old data
 */
export function clearLegacyRestaurantStore(): void {
  if (typeof window === 'undefined') return;
  
  const legacyKey = STORAGE_KEYS.RESTAURANT_V2_OLD;
  if (localStorage.getItem(legacyKey)) {
    localStorage.removeItem(legacyKey);
    console.log('[StorageUtils] Cleared legacy restaurant-v2 store');
  }
}

/**
 * Clear all restaurant-related stores
 * Useful for debugging or resetting state
 */
export function clearRestaurantStores(): void {
  if (typeof window === 'undefined') return;
  
  localStorage.removeItem(STORAGE_KEYS.RESTAURANT);
  localStorage.removeItem(STORAGE_KEYS.RESTAURANT_V2_OLD);
  console.log('[StorageUtils] Cleared all restaurant stores');
}

/**
 * Clear all NovaPoint stores from localStorage
 * Nuclear option for complete reset
 */
export function clearAllStores(): void {
  if (typeof window === 'undefined') return;
  
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
  console.log('[StorageUtils] Cleared all NovaPoint stores');
}

/**
 * Get storage usage info for debugging
 */
export function getStorageInfo(): Record<string, { exists: boolean; size: number }> {
  if (typeof window === 'undefined') return {};
  
  const info: Record<string, { exists: boolean; size: number }> = {};
  
  Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
    const value = localStorage.getItem(key);
    info[name] = {
      exists: value !== null,
      size: value ? new Blob([value]).size : 0,
    };
  });
  
  return info;
}

/**
 * Force refresh a Zustand store by clearing and reloading
 */
export function forceRefreshStore(key: string): void {
  if (typeof window === 'undefined') return;
  
  localStorage.removeItem(key);
  // Trigger a page reload to reinitialize the store
  window.location.reload();
}

/**
 * Debug helper - logs all NovaPoint storage keys
 */
export function debugStorage(): void {
  if (typeof window === 'undefined') return;
  
  console.group('[StorageUtils] Debug Info');
  console.log('Storage Keys:', getStorageInfo());
  
  // Check for any other novapoint-related keys
  const allKeys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.includes('novapoint')) {
      allKeys.push(key);
    }
  }
  console.log('All NovaPoint keys in localStorage:', allKeys);
  console.groupEnd();
}

// Auto-cleanup on module load (client-side only)
if (typeof window !== 'undefined') {
  // Clean up legacy stores on app load
  clearLegacyRestaurantStore();
}
