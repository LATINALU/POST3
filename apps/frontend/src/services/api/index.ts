/**
 * API Services Index
 * Central export for all API services
 */

export { authService } from './auth.service';
export { tenantService } from './tenant.service';

// Re-export types
export type { CreateTenantInput, UpdateTenantInput } from './tenant.service';
