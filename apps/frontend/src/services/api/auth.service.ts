/**
 * Auth API Service
 * Handles all authentication-related API calls
 * NO DEMO DATA - All data comes from real API endpoints
 */

import { MasterUser, Tenant, TenantUser } from '@/store/multi-auth-store.clean';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

interface LoginResponse {
  user: MasterUser;
  token: string;
  tenants: Tenant[];
  requires2FA?: boolean;
}

interface TenantUserLoginResponse {
  user: TenantUser;
  token: string;
}

class AuthService {
  private getHeaders(token?: string): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    return headers;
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
   * Master user login
   */
  async masterLogin(email: string, password: string): Promise<ApiResponse<LoginResponse>> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/master/login`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ email, password }),
      });
      
      return this.handleResponse<LoginResponse>(response);
    } catch (error) {
      return { success: false, error: 'Error de conexión al servidor' };
    }
  }

  /**
   * Verify 2FA code
   */
  async verify2FA(tempToken: string, code: string): Promise<ApiResponse<LoginResponse>> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/master/verify-2fa`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ tempToken, code }),
      });
      
      return this.handleResponse<LoginResponse>(response);
    } catch (error) {
      return { success: false, error: 'Error de conexión al servidor' };
    }
  }

  /**
   * Logout (invalidate token)
   */
  async logout(token: string): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: this.getHeaders(token),
      });
      
      return this.handleResponse<void>(response);
    } catch (error) {
      // Logout should succeed even if API fails
      return { success: true };
    }
  }

  /**
   * Refresh token
   */
  async refreshToken(token: string): Promise<ApiResponse<{ token: string }>> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: this.getHeaders(token),
      });
      
      return this.handleResponse<{ token: string }>(response);
    } catch (error) {
      return { success: false, error: 'Error al refrescar token' };
    }
  }

  /**
   * Get accessible tenants for master user
   */
  async getTenants(token: string): Promise<ApiResponse<Tenant[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/tenants`, {
        headers: this.getHeaders(token),
      });
      
      return this.handleResponse<Tenant[]>(response);
    } catch (error) {
      return { success: false, error: 'Error al cargar negocios' };
    }
  }

  /**
   * Get users for a specific tenant
   */
  async getTenantUsers(token: string, tenantId: string): Promise<ApiResponse<TenantUser[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/tenants/${tenantId}/users`, {
        headers: this.getHeaders(token),
      });
      
      return this.handleResponse<TenantUser[]>(response);
    } catch (error) {
      return { success: false, error: 'Error al cargar usuarios' };
    }
  }

  /**
   * Login as tenant user
   */
  async tenantUserLogin(
    token: string, 
    tenantId: string, 
    userId: string, 
    pin?: string
  ): Promise<ApiResponse<TenantUserLoginResponse>> {
    try {
      const response = await fetch(`${API_BASE_URL}/tenants/${tenantId}/auth/login`, {
        method: 'POST',
        headers: this.getHeaders(token),
        body: JSON.stringify({ userId, pin }),
      });
      
      return this.handleResponse<TenantUserLoginResponse>(response);
    } catch (error) {
      return { success: false, error: 'Error de autenticación' };
    }
  }

  /**
   * Verify tenant user PIN
   */
  async verifyPin(token: string, tenantId: string, userId: string, pin: string): Promise<ApiResponse<boolean>> {
    try {
      const response = await fetch(`${API_BASE_URL}/tenants/${tenantId}/users/${userId}/verify-pin`, {
        method: 'POST',
        headers: this.getHeaders(token),
        body: JSON.stringify({ pin }),
      });
      
      return this.handleResponse<boolean>(response);
    } catch (error) {
      return { success: false, error: 'Error al verificar PIN' };
    }
  }
}

// Export singleton instance
export const authService = new AuthService();
export default authService;
