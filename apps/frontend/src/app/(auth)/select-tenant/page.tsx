'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Building2,
  Store,
  ChefHat,
  Wrench,
  Shirt,
  Sparkles,
  Smartphone,
  BookOpen,
  Croissant,
  Pill,
  Users,
  Clock,
  LogOut,
  Search,
  Grid3X3,
  List,
  Plus,
  Trash2,
  RotateCcw,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useMultiAuthStore, Tenant, BusinessType } from '@/store/multi-auth-store';
import toast from 'react-hot-toast';

const businessTypeConfig: Record<BusinessType, { icon: React.ElementType; color: string; gradient: string }> = {
  restaurant: { icon: ChefHat, color: 'text-orange-500', gradient: 'from-orange-500 to-red-500' },
  grocery: { icon: Store, color: 'text-green-500', gradient: 'from-green-500 to-emerald-500' },
  hardware: { icon: Wrench, color: 'text-amber-500', gradient: 'from-amber-500 to-yellow-500' },
  clothing: { icon: Shirt, color: 'text-purple-500', gradient: 'from-purple-500 to-pink-500' },
  cleaning: { icon: Sparkles, color: 'text-cyan-500', gradient: 'from-cyan-500 to-blue-500' },
  electronics: { icon: Smartphone, color: 'text-blue-500', gradient: 'from-blue-500 to-indigo-500' },
  stationery: { icon: BookOpen, color: 'text-pink-500', gradient: 'from-pink-500 to-rose-500' },
  beauty: { icon: Sparkles, color: 'text-fuchsia-500', gradient: 'from-fuchsia-500 to-purple-500' },
  bakery: { icon: Croissant, color: 'text-yellow-600', gradient: 'from-yellow-500 to-orange-500' },
  pharmacy_otc: { icon: Pill, color: 'text-teal-500', gradient: 'from-teal-500 to-green-500' },
  general: { icon: Building2, color: 'text-gray-500', gradient: 'from-gray-500 to-slate-500' },
};

const businessTypeLabels: Record<BusinessType, string> = {
  restaurant: 'Restaurante',
  grocery: 'Abarrotes',
  hardware: 'Ferreteria',
  clothing: 'Ropa',
  cleaning: 'Limpieza',
  electronics: 'Electronica',
  stationery: 'Papeleria',
  beauty: 'Belleza',
  bakery: 'Panaderia',
  pharmacy_otc: 'Farmacia',
  general: 'General',
};

export default function SelectTenantPage() {
  const router = useRouter();
  const { 
    masterAuth, 
    selectTenant, 
    masterLogout,
    addTenant,
    deleteTenant,
    loadTenants,
  } = useMultiAuthStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTenant, setNewTenant] = useState({
    name: '',
    subdomain: '',
    businessType: 'general' as BusinessType,
    logo: '🏪',
    address: '',
    phone: '',
  });
  const [ownerCredentials, setOwnerCredentials] = useState({
    fullName: '',
    username: '',
    password: '',
    confirmPassword: '',
  });

  useEffect(() => {
    if (!masterAuth.isAuthenticated) {
      router.push('/master-login');
    }
  }, [masterAuth.isAuthenticated, router]);

  const filteredTenants = masterAuth.accessibleTenants.filter(
    (tenant) =>
      tenant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tenant.subdomain?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelectTenant = async (tenant: Tenant) => {
    setIsLoading(tenant.id);
    
    try {
      const result = await selectTenant(tenant.id);
      
      if (result.success) {
        router.push(`/select-user?tenantId=${tenant.id}`);
      } else {
        toast.error(result.error || 'Error al seleccionar negocio');
      }
    } catch (error) {
      toast.error('Error de conexion');
    } finally {
      setIsLoading(null);
    }
  };

  const handleLogout = () => {
    masterLogout();
    router.push('/master-login');
  };

  const handleCreateTenant = async () => {
    // Validaciones
    if (!newTenant.name.trim()) {
      toast.error('El nombre del negocio es requerido');
      return;
    }
    if (!ownerCredentials.fullName.trim()) {
      toast.error('El nombre del dueño es requerido');
      return;
    }
    if (!ownerCredentials.username.trim()) {
      toast.error('El usuario del dueño es requerido');
      return;
    }
    if (ownerCredentials.username.length < 4) {
      toast.error('El usuario debe tener al menos 4 caracteres');
      return;
    }
    if (!ownerCredentials.password) {
      toast.error('La contraseña es requerida');
      return;
    }
    if (ownerCredentials.password.length < 6) {
      toast.error('La contraseña debe tener al menos 6 caracteres');
      return;
    }
    if (ownerCredentials.password !== ownerCredentials.confirmPassword) {
      toast.error('Las contraseñas no coinciden');
      return;
    }
    
    try {
      // Crear tenant con usuario dueño
      const response = await fetch('/api/tenants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newTenant,
          isActive: true,
          owner: {
            fullName: ownerCredentials.fullName,
            username: ownerCredentials.username,
            password: ownerCredentials.password,
          },
        }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Error al crear negocio');
      }
      
      const createdTenant = await response.json();
      
      // Agregar al store local
      addTenant(createdTenant);
      
      toast.success(`Negocio "${newTenant.name}" creado con éxito`);
      toast.success(`Usuario dueño: ${ownerCredentials.username}`);
      
      setShowCreateModal(false);
      setNewTenant({
        name: '',
        subdomain: '',
        businessType: 'general',
        logo: '🏪',
        address: '',
        phone: '',
      });
      setOwnerCredentials({
        fullName: '',
        username: '',
        password: '',
        confirmPassword: '',
      });
    } catch (error: any) {
      toast.error(error.message || 'Error al crear negocio');
    }
  };

  const handleDeleteTenant = (tenant: Tenant, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`¿Eliminar "${tenant.name}"? Esta acción no se puede deshacer.`)) {
      deleteTenant(tenant.id);
      toast.success(`Negocio "${tenant.name}" eliminado`);
    }
  };

  const handleRefreshTenants = async () => {
    try {
      await loadTenants();
      toast.success('Lista actualizada');
    } catch {
      toast.error('Error al actualizar');
    }
  };

  if (!masterAuth.isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800">
      <header className="border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                <Building2 className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-xl">NovaPoint</h1>
                <p className="text-sm text-muted-foreground">Panel de Administracion</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3 px-4 py-2 rounded-lg bg-muted/50">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary/10 text-primary text-sm">
                    {masterAuth.user?.fullName?.charAt(0) || 'A'}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden md:block">
                  <p className="text-sm font-medium">{masterAuth.user?.fullName}</p>
                  <p className="text-xs text-muted-foreground capitalize">{masterAuth.user?.role}</p>
                </div>
              </div>
              <Button variant="outline" size="icon" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Selecciona un Negocio</h2>
          <p className="text-muted-foreground">
            Tienes acceso a {masterAuth.accessibleTenants.length} negocios
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre o subdominio..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="icon"
              onClick={() => setViewMode('grid')}
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              size="icon"
              onClick={() => setViewMode('list')}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleRefreshTenants}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Actualizar
            </Button>
            <Button onClick={() => setShowCreateModal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Negocio
            </Button>
          </div>
        </div>

        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTenants.map((tenant, index) => {
              const config = businessTypeConfig[tenant.businessType];
              const Icon = config.icon;
              
              return (
                <motion.div
                  key={tenant.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card
                    className={`cursor-pointer hover:shadow-xl transition-all duration-300 overflow-hidden group ${
                      isLoading === tenant.id ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => handleSelectTenant(tenant)}
                  >
                    <div className={`h-2 bg-gradient-to-r ${config.gradient}`} />
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-xl bg-gradient-to-br ${config.gradient} text-white shadow-lg`}>
                          {tenant.logo ? (
                            <span className="text-2xl">{tenant.logo}</span>
                          ) : (
                            <Icon className="h-6 w-6" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-lg truncate group-hover:text-primary transition-colors">
                              {tenant.name}
                            </h3>
                            {(tenant as any).seedId && (
                              <code className="text-xs px-1.5 py-0.5 bg-muted rounded font-mono">
                                {(tenant as any).seedId}
                              </code>
                            )}
                          </div>
                          <Badge variant="secondary" className="mt-1">
                            {businessTypeLabels[tenant.businessType]}
                          </Badge>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={(e) => handleDeleteTenant(tenant, e)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="mt-4 pt-4 border-t space-y-2">
                        {tenant.address && (
                          <p className="text-sm text-muted-foreground truncate">
                            {tenant.address}
                          </p>
                        )}
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <Users className="h-4 w-4" />
                            <span>{tenant.activeUsers || 0} usuarios</span>
                          </div>
                          {tenant.lastAccess && (
                            <div className="flex items-center gap-1 text-muted-foreground">
                              <Clock className="h-4 w-4" />
                              <span>Hace {Math.floor((Date.now() - new Date(tenant.lastAccess).getTime()) / 86400000)}d</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {isLoading === tenant.id && (
                        <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTenants.map((tenant, index) => {
              const config = businessTypeConfig[tenant.businessType];
              const Icon = config.icon;
              
              return (
                <motion.div
                  key={tenant.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card
                    className={`cursor-pointer hover:shadow-lg transition-all ${
                      isLoading === tenant.id ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => handleSelectTenant(tenant)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        <div className={`p-2.5 rounded-lg bg-gradient-to-br ${config.gradient} text-white`}>
                          {tenant.logo ? (
                            <span className="text-xl">{tenant.logo}</span>
                          ) : (
                            <Icon className="h-5 w-5" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold truncate">{tenant.name}</h3>
                          <p className="text-sm text-muted-foreground">{tenant.address || tenant.subdomain}</p>
                        </div>
                        <Badge variant="secondary">
                          {businessTypeLabels[tenant.businessType]}
                        </Badge>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            {tenant.activeUsers || 0}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}

        {filteredTenants.length === 0 && (
          <div className="text-center py-12">
            <Building2 className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-semibold mb-2">No se encontraron negocios</h3>
            <p className="text-muted-foreground">
              Intenta con otro termino de busqueda o crea uno nuevo
            </p>
            <div className="flex justify-center gap-2 mt-4">
              <Button variant="outline" onClick={handleRefreshTenants}>
                <RotateCcw className="h-4 w-4 mr-2" />
                Actualizar
              </Button>
              <Button onClick={() => setShowCreateModal(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Crear Negocio
              </Button>
            </div>
          </div>
        )}
      </main>

      {/* Create Tenant Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowCreateModal(false)} />
          <div className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-xl max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-bold">Crear Nuevo Negocio</h2>
              <Button variant="ghost" size="icon" onClick={() => setShowCreateModal(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>
            
            <div className="p-6 space-y-4">
              {/* Información del Negocio */}
              <div className="pb-4 border-b">
                <h3 className="font-semibold text-primary mb-3">📋 Información del Negocio</h3>
                
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium mb-1">Nombre del Negocio *</label>
                    <Input
                      value={newTenant.name}
                      onChange={(e) => setNewTenant({ ...newTenant, name: e.target.value })}
                      placeholder="Mi Negocio"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium mb-1">Tipo de Negocio</label>
                      <select
                        value={newTenant.businessType}
                        onChange={(e) => setNewTenant({ ...newTenant, businessType: e.target.value as BusinessType })}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary bg-background"
                      >
                        {Object.entries(businessTypeLabels).map(([value, label]) => (
                          <option key={value} value={value}>{label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Logo (Emoji)</label>
                      <Input
                        value={newTenant.logo}
                        onChange={(e) => setNewTenant({ ...newTenant, logo: e.target.value })}
                        placeholder="🏪"
                        maxLength={2}
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium mb-1">Teléfono</label>
                      <Input
                        value={newTenant.phone}
                        onChange={(e) => setNewTenant({ ...newTenant, phone: e.target.value })}
                        placeholder="555-123-4567"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Subdominio</label>
                      <Input
                        value={newTenant.subdomain}
                        onChange={(e) => setNewTenant({ ...newTenant, subdomain: e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '') })}
                        placeholder="minegocio"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1">Dirección</label>
                    <Input
                      value={newTenant.address}
                      onChange={(e) => setNewTenant({ ...newTenant, address: e.target.value })}
                      placeholder="Calle Principal #123"
                    />
                  </div>
                </div>
              </div>
              
              {/* Credenciales del Dueño */}
              <div className="pt-2">
                <h3 className="font-semibold text-primary mb-3">👤 Usuario Dueño del Negocio</h3>
                <p className="text-sm text-muted-foreground mb-3">Estas credenciales serán usadas por el dueño para iniciar sesión.</p>
                
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium mb-1">Nombre Completo *</label>
                    <Input
                      value={ownerCredentials.fullName}
                      onChange={(e) => setOwnerCredentials({ ...ownerCredentials, fullName: e.target.value })}
                      placeholder="Juan Pérez García"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1">Usuario *</label>
                    <Input
                      value={ownerCredentials.username}
                      onChange={(e) => setOwnerCredentials({ ...ownerCredentials, username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '') })}
                      placeholder="juanperez"
                    />
                    <p className="text-xs text-muted-foreground mt-1">Solo letras minúsculas, números y guión bajo</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium mb-1">Contraseña *</label>
                      <Input
                        type="password"
                        value={ownerCredentials.password}
                        onChange={(e) => setOwnerCredentials({ ...ownerCredentials, password: e.target.value })}
                        placeholder="••••••••"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Confirmar *</label>
                      <Input
                        type="password"
                        value={ownerCredentials.confirmPassword}
                        onChange={(e) => setOwnerCredentials({ ...ownerCredentials, confirmPassword: e.target.value })}
                        placeholder="••••••••"
                      />
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">Mínimo 6 caracteres</p>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end gap-2 p-6 border-t">
              <Button variant="outline" onClick={() => setShowCreateModal(false)}>
                Cancelar
              </Button>
              <Button onClick={handleCreateTenant}>
                <Plus className="h-4 w-4 mr-2" />
                Crear Negocio
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
