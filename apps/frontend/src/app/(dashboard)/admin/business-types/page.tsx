'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Building2,
  Search,
  Filter,
  BarChart3,
  Settings,
  ChevronRight,
  Users,
  TrendingUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  useBusinessTypesStore,
  BusinessType,
  BusinessTypeCode,
} from '@/store/business-types-store';
import { cn } from '@/lib/utils';

// Demo tenant data
interface DemoTenant {
  id: string;
  name: string;
  email: string;
  businessTypeCode: BusinessTypeCode;
  enabledFeatures: string[];
  createdAt: Date;
  isActive: boolean;
}

const demoTenants: DemoTenant[] = [
  {
    id: '1',
    name: 'La Casa del Taco',
    email: 'admin@casadeltaco.com',
    businessTypeCode: 'restaurant',
    enabledFeatures: ['tables', 'orders', 'kitchen', 'reservations', 'split_bills', 'modifiers'],
    createdAt: new Date('2024-01-15'),
    isActive: true,
  },
  {
    id: '2',
    name: 'Abarrotes Don Pepe',
    email: 'donpepe@gmail.com',
    businessTypeCode: 'grocery',
    enabledFeatures: ['barcode', 'inventory', 'expiry_dates', 'lot_tracking'],
    createdAt: new Date('2024-02-20'),
    isActive: true,
  },
  {
    id: '3',
    name: 'Ferretería El Martillo',
    email: 'contacto@elmartillo.com',
    businessTypeCode: 'hardware',
    enabledFeatures: ['pieces', 'measurements', 'inventory', 'unit_conversion'],
    createdAt: new Date('2024-03-10'),
    isActive: true,
  },
  {
    id: '4',
    name: 'Boutique Elegance',
    email: 'info@elegance.mx',
    businessTypeCode: 'clothing',
    enabledFeatures: ['sizes', 'colors', 'seasons', 'inventory'],
    createdAt: new Date('2024-04-05'),
    isActive: true,
  },
  {
    id: '5',
    name: 'Café del Centro',
    email: 'cafe@centro.com',
    businessTypeCode: 'restaurant',
    enabledFeatures: ['tables', 'orders', 'kitchen', 'modifiers'],
    createdAt: new Date('2024-05-12'),
    isActive: true,
  },
  {
    id: '6',
    name: 'Tech Store MX',
    email: 'ventas@techstore.mx',
    businessTypeCode: 'electronics',
    enabledFeatures: ['warranties', 'repairs', 'inventory', 'serial_tracking'],
    createdAt: new Date('2024-06-01'),
    isActive: true,
  },
  {
    id: '7',
    name: 'Panadería San José',
    email: 'panaderia@sanjose.com',
    businessTypeCode: 'bakery',
    enabledFeatures: ['daily_production', 'special_orders', 'inventory'],
    createdAt: new Date('2024-06-15'),
    isActive: true,
  },
  {
    id: '8',
    name: 'Estética Glamour',
    email: 'citas@glamour.mx',
    businessTypeCode: 'beauty',
    enabledFeatures: ['appointments', 'services', 'inventory', 'client_history'],
    createdAt: new Date('2024-07-01'),
    isActive: false,
  },
];

function StatCard({
  title,
  value,
  icon,
  color,
  subtitle,
}: {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
  subtitle?: string;
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold mt-1">{value}</p>
            {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
          </div>
          <div className={cn('p-3 rounded-xl', color)}>{icon}</div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function BusinessTypesAdminPage() {
  const { businessTypes, availableFeatures } = useBusinessTypesStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<BusinessTypeCode | 'all'>('all');

  // Calculate stats
  const stats = useMemo(() => {
    const byType: Record<string, number> = {};
    const featureUsage: Record<string, number> = {};

    demoTenants.forEach((tenant) => {
      // Count by type
      byType[tenant.businessTypeCode] = (byType[tenant.businessTypeCode] || 0) + 1;

      // Count feature usage
      tenant.enabledFeatures.forEach((feature) => {
        featureUsage[feature] = (featureUsage[feature] || 0) + 1;
      });
    });

    return {
      total: demoTenants.length,
      active: demoTenants.filter((t) => t.isActive).length,
      byType,
      featureUsage,
    };
  }, []);

  // Filter tenants
  const filteredTenants = useMemo(() => {
    return demoTenants.filter((tenant) => {
      const matchesSearch =
        tenant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tenant.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === 'all' || tenant.businessTypeCode === filterType;
      return matchesSearch && matchesType;
    });
  }, [searchTerm, filterType]);

  // Get top features
  const topFeatures = useMemo(() => {
    return Object.entries(stats.featureUsage)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 8);
  }, [stats.featureUsage]);

  const getBusinessType = (code: BusinessTypeCode): BusinessType | undefined => {
    return businessTypes.find((bt) => bt.code === code);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/admin">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold">Giros de Negocio</h1>
                <p className="text-gray-600">
                  Administra los giros y características de todos los negocios
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard
            title="Total Negocios"
            value={stats.total}
            icon={<Building2 className="w-6 h-6 text-white" />}
            color="bg-blue-500"
          />
          <StatCard
            title="Activos"
            value={stats.active}
            icon={<TrendingUp className="w-6 h-6 text-white" />}
            color="bg-green-500"
            subtitle={`${Math.round((stats.active / stats.total) * 100)}% del total`}
          />
          <StatCard
            title="Restaurantes"
            value={stats.byType.restaurant || 0}
            icon={<span className="text-2xl">🍽️</span>}
            color="bg-red-100"
          />
          <StatCard
            title="Tiendas"
            value={stats.byType.grocery || 0}
            icon={<span className="text-2xl">🛒</span>}
            color="bg-emerald-100"
          />
        </div>

        {/* Distribution by Type */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Distribución por Giro de Negocio
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {businessTypes.map((type) => {
                const count = stats.byType[type.code] || 0;
                const percentage = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;

                return (
                  <div
                    key={type.code}
                    className={cn(
                      'p-4 border-2 rounded-xl text-center transition-all cursor-pointer',
                      filterType === type.code
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    )}
                    onClick={() =>
                      setFilterType(filterType === type.code ? 'all' : type.code)
                    }
                  >
                    <span className="text-3xl block mb-2">{type.icon}</span>
                    <div className="text-2xl font-bold">{count}</div>
                    <div className="text-xs text-gray-500">{type.name.split('/')[0].trim()}</div>
                    <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: type.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Top Features */}
        <Card>
          <CardHeader>
            <CardTitle>Características Más Utilizadas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topFeatures.map(([featureCode, count]) => {
                const feature = availableFeatures.find((f) => f.code === featureCode);
                const percentage = Math.round((count / stats.total) * 100);

                return (
                  <div key={featureCode} className="flex items-center gap-4">
                    <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      {feature?.icon || '⚙️'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium truncate">
                          {feature?.name || featureCode}
                        </span>
                        <span className="text-sm text-gray-500 ml-2">
                          {count} negocios ({percentage}%)
                        </span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500 rounded-full"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Tenants List */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Negocios Registrados
              </CardTitle>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Buscar negocio..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 w-64"
                  />
                </div>
                {filterType !== 'all' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setFilterType('all')}
                  >
                    <Filter className="w-4 h-4 mr-1" />
                    Limpiar filtro
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Negocio
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Giro
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Características
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredTenants.map((tenant) => {
                    const businessType = getBusinessType(tenant.businessTypeCode);

                    return (
                      <tr key={tenant.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="font-medium text-gray-900">{tenant.name}</div>
                            <div className="text-sm text-gray-500">{tenant.email}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{businessType?.icon}</span>
                            <span className="text-sm">
                              {businessType?.name.split('/')[0].trim()}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-wrap gap-1">
                            {tenant.enabledFeatures.slice(0, 3).map((feature) => (
                              <Badge key={feature} variant="secondary" className="text-xs">
                                {feature}
                              </Badge>
                            ))}
                            {tenant.enabledFeatures.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{tenant.enabledFeatures.length - 3}
                              </Badge>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge
                            variant={tenant.isActive ? 'default' : 'secondary'}
                            className={
                              tenant.isActive
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-600'
                            }
                          >
                            {tenant.isActive ? 'Activo' : 'Inactivo'}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/admin/tenants/${tenant.id}`}>
                              <Settings className="w-4 h-4 mr-1" />
                              Configurar
                            </Link>
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {filteredTenants.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <Building2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No se encontraron negocios con los filtros aplicados</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
