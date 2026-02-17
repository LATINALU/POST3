/**
 * Utility to clear all persisted store data
 * Run this to reset the app to a clean state
 */

const STORE_KEYS = [
  'novapoint-restaurant',
  'novapoint-inventory', 
  'novapoint-advanced-inventory',
  'novapoint-customers',
  'novapoint-business-types',
  'novapoint-multi-auth',
];

export function clearAllStorageData() {
  if (typeof window === 'undefined') return;
  
  STORE_KEYS.forEach(key => {
    localStorage.removeItem(key);
  });
  
  console.log('✅ All NovaPoint storage data cleared');
}

export function clearStorageAndReload() {
  clearAllStorageData();
  window.location.reload();
}

// Auto-clear on version mismatch (for upgrades)
const CURRENT_VERSION = '2.0.0-clean';

export function checkAndClearOldData() {
  if (typeof window === 'undefined') return;
  
  const storedVersion = localStorage.getItem('novapoint-version');
  
  if (storedVersion !== CURRENT_VERSION) {
    console.log('🔄 Version mismatch, clearing old demo data...');
    clearAllStorageData();
    localStorage.setItem('novapoint-version', CURRENT_VERSION);
  }
}
