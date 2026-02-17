'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';

interface PlatformStats {
  totalTenants: number;
  activeTenants: number;
  suspendedTenants: number;
  totalUsers: number;
  totalProducts: number;
  totalSales: number;
  tenantsByType: Record<string, number>;
}

interface Tenant {
  id: string;
  name: string;
  subdomain: string;
  businessType: string;
  email: string;
  isActive: boolean;
  createdAt: string;
  _count: {
    users: number;
    products: number;
    sales: number;
  };
}

const businessTypes = [
  { value: 'restaurant', label: 'Restaurante', icon: '🍽️' },
  { value: 'grocery', label: 'Abarrotes', icon: '🛒' },
  { value: 'pharmacy_otc', label: 'Farmacia', icon: '💊' },
  { value: 'clothing', label: 'Ropa', icon: '👕' },
  { value: 'hardware', label: 'Ferretería', icon: '🔧' },
  { value: 'electronics', label: 'Electrónica', icon: '📱' },
  { value: 'beauty', label: 'Belleza', icon: '💄' },
  { value: 'bakery', label: 'Panadería', icon: '🥖' },
  { value: 'general', label: 'General', icon: '📦' },
];

export default function MasterDashboard() {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const [newTenant, setNewTenant] = useState({
    name: '',
    businessType: 'general',
    initialEmail: '',
    phone: '',
    address: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // In production, these would be API calls
      // For now, using mock data
      setStats({
        totalTenants: 156,
        activeTenants: 148,
        suspendedTenants: 8,
        totalUsers: 2458,
        totalProducts: 45230,
        totalSales: 128450,
        tenantsByType: {
          restaurant: 45,
          grocery: 38,
          pharmacy_otc: 22,
          clothing: 18,
          general: 33,
        },
      });

      setTenants([
        {
          id: '1',
          name: 'Restaurante El Buen Sabor',
          subdomain: 'elbuensabor',
          businessType: 'restaurant',
          email: 'admin@elbuensabor.com',
          isActive: true,
          createdAt: '2024-01-15',
          _count: { users: 8, products: 120, sales: 3450 },
        },
        {
          id: '2',
          name: 'Farmacia San José',
          subdomain: 'farmaciasanjose',
          businessType: 'pharmacy_otc',
          email: 'admin@farmaciasanjose.com',
          isActive: true,
          createdAt: '2024-02-20',
          _count: { users: 5, products: 890, sales: 2100 },
        },
        {
          id: '3',
          name: 'Tienda de Ropa Moda Express',
          subdomain: 'modaexpress',
          businessType: 'clothing',
          email: 'admin@modaexpress.com',
          isActive: false,
          createdAt: '2024-03-10',
          _count: { users: 3, products: 450, sales: 890 },
        },
      ]);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTenant = async () => {
    try {
      // API call would go here
      console.log('Creating tenant:', newTenant);
      
      // Simulate success
      alert(`Negocio creado exitosamente!\n\nCredenciales temporales:\nEmail: ${newTenant.initialEmail}\nContraseña: [Generada automáticamente]\nURL: https://${newTenant.name.toLowerCase().replace(/\s+/g, '-')}.novapoint.com`);
      
      setShowCreateModal(false);
      setNewTenant({
        name: '',
        businessType: 'general',
        initialEmail: '',
        phone: '',
        address: '',
      });
      loadData();
    } catch (error) {
      console.error('Error creating tenant:', error);
    }
  };

  const handleSuspendTenant = async (tenantId: string) => {
    if (!confirm('¿Estás seguro de suspender este negocio?')) return;
    
    try {
      // API call would go here
      setTenants(tenants.map(t => 
        t.id === tenantId ? { ...t, isActive: false } : t
      ));
    } catch (error) {
      console.error('Error suspending tenant:', error);
    }
  };

  const handleReactivateTenant = async (tenantId: string) => {
    try {
      // API call would go here
      setTenants(tenants.map(t => 
        t.id === tenantId ? { ...t, isActive: true } : t
      ));
    } catch (error) {
      console.error('Error reactivating tenant:', error);
    }
  };

  const filteredTenants = tenants.filter(tenant => {
    const matchesSearch = tenant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         tenant.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || tenant.businessType === filterType;
    const matchesStatus = filterStatus === 'all' || 
                         (filterStatus === 'active' && tenant.isActive) ||
                         (filterStatus === 'suspended' && !tenant.isActive);
    return matchesSearch && matchesType && matchesStatus;
  });

  const getBusinessTypeInfo = (type: string) => {
    return businessTypes.find(bt => bt.value === type) || { label: type, icon: '📦' };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Panel de Super Administración</h1>
          <p className="text-muted-foreground">Gestión completa de la plataforma NovaPoint</p>
        </div>
        <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
          <DialogTrigger asChild>
            <Button size="lg">
              + Crear Nuevo Negocio
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Crear Nuevo Negocio</DialogTitle>
              <DialogDescription>
                Ingresa los datos del nuevo negocio. Se generarán credenciales temporales.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre del Negocio</Label>
                <Input
                  id="name"
                  value={newTenant.name}
                  onChange={(e) => setNewTenant({ ...newTenant, name: e.target.value })}
                  placeholder="Ej: Restaurante El Buen Sabor"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Tipo de Negocio</Label>
                <Select
                  value={newTenant.businessType}
                  onValueChange={(value) => setNewTenant({ ...newTenant, businessType: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {businessTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.icon} {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email del Propietario</Label>
                <Input
                  id="email"
                  type="email"
                  value={newTenant.initialEmail}
                  onChange={(e) => setNewTenant({ ...newTenant, initialEmail: e.target.value })}
                  placeholder="admin@ejemplo.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Teléfono (opcional)</Label>
                <Input
                  id="phone"
                  value={newTenant.phone}
                  onChange={(e) => setNewTenant({ ...newTenant, phone: e.target.value })}
                  placeholder="+52 555 123 4567"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Dirección (opcional)</Label>
                <Input
                  id="address"
                  value={newTenant.address}
                  onChange={(e) => setNewTenant({ ...newTenant, address: e.target.value })}
                  placeholder="Calle, Número, Ciudad"
                />
              </div>
              <Button onClick={handleCreateTenant} className="w-full">
                Crear Negocio
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Negocios Totales</CardTitle>
            <span className="text-2xl">🏪</span>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats?.totalTenants}</div>
            <p className="text-xs text-muted-foreground">
              {stats?.activeTenants} activos, {stats?.suspendedTenants} suspendidos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Usuarios Totales</CardTitle>
            <span className="text-2xl">👥</span>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats?.totalUsers?.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">En todos los negocios</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Productos</CardTitle>
            <span className="text-2xl">📦</span>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats?.totalProducts?.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Registrados en plataforma</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Ventas Totales</CardTitle>
            <span className="text-2xl">💰</span>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats?.totalSales?.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Transacciones procesadas</p>
          </CardContent>
        </Card>
      </div>

      {/* Tenants by Type */}
      <Card>
        <CardHeader>
          <CardTitle>Negocios por Tipo</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            {stats?.tenantsByType && Object.entries(stats.tenantsByType).map(([type, count]) => {
              const typeInfo = getBusinessTypeInfo(type);
              return (
                <div key={type} className="flex items-center gap-2 bg-muted rounded-lg px-4 py-2">
                  <span className="text-xl">{typeInfo.icon}</span>
                  <span className="font-medium">{typeInfo.label}</span>
                  <Badge variant="secondary">{count}</Badge>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Tenants Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <CardTitle>Negocios Registrados</CardTitle>
            <div className="flex flex-wrap gap-2">
              <Input
                placeholder="Buscar..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-48"
              />
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los tipos</SelectItem>
                  {businessTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.icon} {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="active">Activos</SelectItem>
                  <SelectItem value="suspended">Suspendidos</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Negocio</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Usuarios</TableHead>
                <TableHead>Productos</TableHead>
                <TableHead>Ventas</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTenants.map((tenant) => {
                const typeInfo = getBusinessTypeInfo(tenant.businessType);
                return (
                  <TableRow key={tenant.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{tenant.name}</div>
                        <div className="text-xs text-muted-foreground">{tenant.subdomain}.novapoint.com</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {typeInfo.icon} {typeInfo.label}
                      </Badge>
                    </TableCell>
                    <TableCell>{tenant.email}</TableCell>
                    <TableCell>{tenant._count.users}</TableCell>
                    <TableCell>{tenant._count.products}</TableCell>
                    <TableCell>{tenant._count.sales}</TableCell>
                    <TableCell>
                      <Badge variant={tenant.isActive ? 'default' : 'destructive'}>
                        {tenant.isActive ? 'Activo' : 'Suspendido'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm">
                          Ver
                        </Button>
                        {tenant.isActive ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive"
                            onClick={() => handleSuspendTenant(tenant.id)}
                          >
                            Suspender
                          </Button>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-green-600"
                            onClick={() => handleReactivateTenant(tenant.id)}
                          >
                            Reactivar
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {filteredTenants.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No se encontraron negocios
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
