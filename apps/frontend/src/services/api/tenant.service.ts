/**
 * Tenant API Service
 * Handles all tenant-related API calls
 * NO DEMO DATA - All data comes from real API endpoints
 */

import { Tenant, BusinessType } from '@/store/multi-auth-store.clean';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

export interface CreateTenantInput {
  name: string;
  subdomain?: string;
  businessType: BusinessType;
  logo?: string;
  address?: string;
  phone?: string;
}

export interface UpdateTenantInput {
  name?: string;
  subdomain?: string;
  businessType?: BusinessType;
  logo?: string;
  address?: string;
  phone?: string;
  isActive?: boolean;
}

class TenantService {
  private getHeaders(token: string): HeadersInit {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };
  }

  private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    if (!response.ok) {
      try {
        const error = await response.json();
        return { 
          success: false, 
          error: error.message || error.error || `Error ${response.status}` 
        };
      } catch {
        return { success: false, error: `Error ${response.status}` };
      }
    }
    
    try {
      const data = await response.json();
      return { success: true, data };
    } catch {
      return { success: true };
    }
  }

  /**
   * Get all tenants (paginated)
   */
  async getAll(
    token: string, 
    page: number = 1, 
    limit: number = 20
  ): Promise<ApiResponse<PaginatedResponse<Tenant>>> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/tenants?page=${page}&limit=${limit}`,
        { headers: this.getHeaders(token) }
      );
      
      return this.handleResponse<PaginatedResponse<Tenant>>(response);
    } catch (error) {
      return { success: false, error: 'Error al cargar negocios' };
    }
  }

  /**
   * Get a single tenant by ID
   */
  async getById(token: string, id: string): Promise<ApiResponse<Tenant>> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/tenants/${id}`,
        { headers: this.getHeaders(token) }
      );
      
      return this.handleResponse<Tenant>(response);
    } catch (error) {
      return { success: false, error: 'Error al cargar negocio' };
    }
  }

  /**
   * Create a new tenant
   */
  async create(token: string, input: CreateTenantInput): Promise<ApiResponse<Tenant>> {
    try {
      const response = await fetch(`${API_BASE_URL}/tenants`, {
        method: 'POST',
        headers: this.getHeaders(token),
        body: JSON.stringify(input),
      });
      
      return this.handleResponse<Tenant>(response);
    } catch (error) {
      return { success: false, error: 'Error al crear negocio' };
    }
  }

  /**
   * Update a tenant
   */
  async update(token: string, id: string, input: UpdateTenantInput): Promise<ApiResponse<Tenant>> {
    try {
      const response = await fetch(`${API_BASE_URL}/tenants/${id}`, {
        method: 'PATCH',
        headers: this.getHeaders(token),
        body: JSON.stringify(input),
      });
      
      return this.handleResponse<Tenant>(response);
    } catch (error) {
      return { success: false, error: 'Error al actualizar negocio' };
    }
  }

  /**
   * Delete a tenant
   */
  async delete(token: string, id: string): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/tenants/${id}`, {
        method: 'DELETE',
        headers: this.getHeaders(token),
      });
      
      return this.handleResponse<void>(response);
    } catch (error) {
      return { success: false, error: 'Error al eliminar negocio' };
    }
  }

  /**
   * Suspend a tenant
   */
  async suspend(token: string, id: string, reason: string): Promise<ApiResponse<Tenant>> {
    try {
      const response = await fetch(`${API_BASE_URL}/tenants/${id}/suspend`, {
        method: 'POST',
        headers: this.getHeaders(token),
        body: JSON.stringify({ reason }),
      });
      
      return this.handleResponse<Tenant>(response);
    } catch (error) {
      return { success: false, error: 'Error al suspender negocio' };
    }
  }

  /**
   * Reactivate a tenant
   */
  async reactivate(token: string, id: string): Promise<ApiResponse<Tenant>> {
    try {
      const response = await fetch(`${API_BASE_URL}/tenants/${id}/reactivate`, {
        method: 'POST',
        headers: this.getHeaders(token),
      });
      
      return this.handleResponse<Tenant>(response);
    } catch (error) {
      return { success: false, error: 'Error al reactivar negocio' };
    }
  }

  /**
   * Get tenant statistics
   */
  async getStats(token: string, id: string): Promise<ApiResponse<{
    totalUsers: number;
    activeUsers: number;
    totalProducts: number;
    totalSales: number;
    lastActivity: Date | null;
  }>> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/tenants/${id}/stats`,
        { headers: this.getHeaders(token) }
      );
      
      return this.handleResponse(response);
    } catch (error) {
      return { success: false, error: 'Error al cargar estadísticas' };
    }
  }
}

// Export singleton instance
export const tenantService = new TenantService();
export default tenantService;
