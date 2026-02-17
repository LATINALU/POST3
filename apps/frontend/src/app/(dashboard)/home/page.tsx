'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ChevronRight,
  Settings,
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Package,
  Users,
  Clock,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  useBusinessTypesStore,
  SystemModule,
} from '@/store/business-types-store';
import { cn } from '@/lib/utils';

function StatCard({
  title,
  value,
  change,
  icon,
  color,
}: {
  title: string;
  value: string;
  change?: string;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
            {change && (
              <p className={cn('text-xs mt-1', change.startsWith('+') ? 'text-green-600' : 'text-red-600')}>
                {change} vs ayer
              </p>
            )}
          </div>
          <div className={cn('p-3 rounded-xl', color)}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ModuleCard({ module }: { module: SystemModule }) {
  return (
    <Link href={module.path}>
      <motion.div
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-shadow cursor-pointer h-full"
      >
        <div className="flex items-start justify-between mb-4">
          <div className={cn('p-3 rounded-xl text-white', module.color)}>
            <span className="text-2xl">{module.icon}</span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400" />
        </div>
        <h3 className="font-bold text-lg text-gray-900 mb-1">{module.name}</h3>
        <p className="text-sm text-gray-600">{module.description}</p>
      </motion.div>
    </Link>
  );
}

export default function HomePage() {
  const {
    currentTenantConfig,
    getBusinessType,
    getAvailableModules,
  } = useBusinessTypesStore();

  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const businessType = currentTenantConfig
    ? getBusinessType(currentTenantConfig.businessTypeCode)
    : undefined;

  const availableModules = getAvailableModules();

  const greeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 18) return 'Buenas tardes';
    return 'Buenas noches';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {greeting()}, Administrador
              </h1>
              <div className="flex items-center mt-2 text-gray-600">
                <span className="text-xl mr-2">{businessType?.icon || '🏪'}</span>
                <span>{businessType?.name || 'Negocio General'}</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-sm text-gray-500">
                  {currentTime.toLocaleDateString('es-MX', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </div>
                <div className="text-lg font-semibold">
                  {currentTime.toLocaleTimeString('es-MX', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
              </div>

              <Link href="/admin/settings">
                <Button variant="outline" size="icon">
                  <Settings className="w-5 h-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Ventas de Hoy"
            value="$12,458.00"
            change="+12.5%"
            icon={<DollarSign className="w-6 h-6 text-white" />}
            color="bg-green-500"
          />
          <StatCard
            title="Transacciones"
            value="48"
            change="+8"
            icon={<ShoppingCart className="w-6 h-6 text-white" />}
            color="bg-blue-500"
          />
          <StatCard
            title="Productos Vendidos"
            value="156"
            icon={<Package className="w-6 h-6 text-white" />}
            color="bg-purple-500"
          />
          <StatCard
            title="Clientes Atendidos"
            value="32"
            change="+5"
            icon={<Users className="w-6 h-6 text-white" />}
            color="bg-orange-500"
          />
        </div>

        {/* Modules Grid */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Módulos Disponibles</h2>
          
          {availableModules.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No hay módulos disponibles
                </h3>
                <p className="text-gray-600 mb-4">
                  Configura el giro del negocio para habilitar módulos.
                </p>
                <Link href="/admin/settings/business-type">
                  <Button>Configurar Giro</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {availableModules.map((module) => (
                <ModuleCard key={module.id} module={module} />
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Acciones Rápidas</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link href="/pos">
              <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
                <ShoppingCart className="w-6 h-6" />
                <span>Nueva Venta</span>
              </Button>
            </Link>
            <Link href="/inventory/scanner">
              <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
                <Package className="w-6 h-6" />
                <span>Escanear Producto</span>
              </Button>
            </Link>
            <Link href="/reports">
              <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
                <TrendingUp className="w-6 h-6" />
                <span>Ver Reportes</span>
              </Button>
            </Link>
            <Link href="/customers">
              <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
                <Users className="w-6 h-6" />
                <span>Clientes</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* Recent Activity */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Actividad Reciente</h2>
          <Card>
            <CardContent className="p-0">
              <div className="divide-y">
                {[
                  { action: 'Venta completada', amount: '$245.00', time: 'Hace 5 min', type: 'sale' },
                  { action: 'Producto agregado al inventario', amount: '50 unidades', time: 'Hace 15 min', type: 'inventory' },
                  { action: 'Nuevo cliente registrado', amount: 'Juan Pérez', time: 'Hace 30 min', type: 'customer' },
                  { action: 'Venta completada', amount: '$128.50', time: 'Hace 45 min', type: 'sale' },
                  { action: 'Reporte diario generado', amount: '', time: 'Hace 1 hora', type: 'report' },
                ].map((activity, index) => (
                  <div key={index} className="flex items-center justify-between p-4 hover:bg-gray-50">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        'w-10 h-10 rounded-full flex items-center justify-center',
                        activity.type === 'sale' ? 'bg-green-100 text-green-600' :
                        activity.type === 'inventory' ? 'bg-blue-100 text-blue-600' :
                        activity.type === 'customer' ? 'bg-purple-100 text-purple-600' :
                        'bg-gray-100 text-gray-600'
                      )}>
                        {activity.type === 'sale' && <DollarSign className="w-5 h-5" />}
                        {activity.type === 'inventory' && <Package className="w-5 h-5" />}
                        {activity.type === 'customer' && <Users className="w-5 h-5" />}
                        {activity.type === 'report' && <TrendingUp className="w-5 h-5" />}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{activity.action}</p>
                        {activity.amount && (
                          <p className="text-sm text-gray-600">{activity.amount}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <Clock className="w-4 h-4 mr-1" />
                      {activity.time}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Business Type Info */}
        {businessType && (
          <Card className="bg-gradient-to-r from-gray-900 to-gray-800 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="text-4xl">{businessType.icon}</span>
                  <div>
                    <h3 className="text-xl font-bold">{businessType.name}</h3>
                    <p className="text-gray-300 text-sm">{businessType.description}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-400 mb-1">Características activas</p>
                  <p className="text-2xl font-bold">
                    {currentTenantConfig?.enabledFeatures.length || 0}
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-700 flex items-center justify-between">
                <div className="flex flex-wrap gap-2">
                  {currentTenantConfig?.enabledFeatures.slice(0, 5).map((feature) => (
                    <span
                      key={feature}
                      className="px-2 py-1 bg-white/10 rounded text-xs"
                    >
                      {feature}
                    </span>
                  ))}
                  {(currentTenantConfig?.enabledFeatures.length || 0) > 5 && (
                    <span className="px-2 py-1 bg-white/10 rounded text-xs">
                      +{(currentTenantConfig?.enabledFeatures.length || 0) - 5} más
                    </span>
                  )}
                </div>
                <Link href="/admin/settings/business-type">
                  <Button variant="outline" size="sm" className="bg-white/10 border-white/20 hover:bg-white/20 text-white">
                    <Settings className="w-4 h-4 mr-2" />
                    Configurar
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
