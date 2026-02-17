/**
 * Restaurant Gradient System
 * Reusable gradients for restaurant UI components
 */

export const restaurantGradients = {
  // Premium header gradients
  premium: 'linear-gradient(135deg, var(--restaurant-primary) 0%, var(--restaurant-secondary) 100%)',
  premiumSoft: 'linear-gradient(135deg, var(--restaurant-primary) 0%, var(--restaurant-accent) 100%)',
  
  // Button gradients
  primaryButton: 'linear-gradient(90deg, var(--restaurant-primary) 0%, var(--restaurant-secondary) 100%)',
  successButton: 'linear-gradient(90deg, var(--restaurant-success) 0%, #4ade80 100%)',
  warningButton: 'linear-gradient(90deg, var(--restaurant-warning) 0%, #fbbf24 100%)',
  
  // Table status gradients
  tableAvailable: 'linear-gradient(135deg, var(--restaurant-table-available) 0%, #86efac 100%)',
  tableOccupied: 'linear-gradient(135deg, var(--restaurant-table-occupied) 0%, #fca5a5 100%)',
  tableReserved: 'linear-gradient(135deg, var(--restaurant-table-reserved) 0%, #fde047 100%)',
  tableCleaning: 'linear-gradient(135deg, var(--restaurant-table-cleaning) 0%, #d1d5db 100%)',
  
  // Highlight gradients
  highlight: 'linear-gradient(90deg, rgba(214, 158, 46, 0.1) 0%, rgba(197, 48, 48, 0.1) 100%)',
  highlightSuccess: 'linear-gradient(90deg, rgba(56, 161, 105, 0.1) 0%, rgba(72, 187, 120, 0.1) 100%)',
  
  // Kitchen zone gradients
  zoneKitchen: 'linear-gradient(135deg, #ef4444 0%, #f97316 100%)',
  zoneGrill: 'linear-gradient(135deg, #dc2626 0%, #ea580c 100%)',
  zoneBar: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)',
  zoneDesserts: 'linear-gradient(135deg, #ec4899 0%, #f472b6 100%)',
  
  // Background overlays
  darkOverlay: 'linear-gradient(180deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.3) 100%)',
  lightOverlay: 'linear-gradient(180deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)',
  
  // Card gradients
  cardShine: 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, transparent 50%, rgba(0,0,0,0.05) 100%)',
} as const;

export type GradientName = keyof typeof restaurantGradients;

/**
 * Get gradient by name
 */
export function getGradient(name: GradientName): string {
  return restaurantGradients[name];
}

/**
 * Create custom gradient
 */
export function createGradient(
  direction: string,
  ...colorStops: Array<{ color: string; position: string }>
): string {
  const stops = colorStops.map(stop => `${stop.color} ${stop.position}`).join(', ');
  return `linear-gradient(${direction}, ${stops})`;
}

/**
 * Get zone gradient by zone name
 */
export function getZoneGradient(zone: 'kitchen' | 'grill' | 'bar' | 'desserts'): string {
  const zoneGradients: Record<string, string> = {
    kitchen: restaurantGradients.zoneKitchen,
    grill: restaurantGradients.zoneGrill,
    bar: restaurantGradients.zoneBar,
    desserts: restaurantGradients.zoneDesserts,
  };
  return zoneGradients[zone] || restaurantGradients.zoneKitchen;
}

/**
 * Get table status gradient
 */
export function getTableGradient(
  status: 'available' | 'occupied' | 'reserved' | 'cleaning'
): string {
  const tableGradients: Record<string, string> = {
    available: restaurantGradients.tableAvailable,
    occupied: restaurantGradients.tableOccupied,
    reserved: restaurantGradients.tableReserved,
    cleaning: restaurantGradients.tableCleaning,
  };
  return tableGradients[status] || restaurantGradients.tableAvailable;
}
