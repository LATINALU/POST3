'use client';

import { motion } from 'framer-motion';
import {
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Users,
  Package,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useInventoryStore } from '@/store/inventory-store';
import { formatCurrency } from '@/lib/utils';

const stats = [
  {
    title: 'Ventas de Hoy',
    value: '$12,450.00',
    change: '+12.5%',
    trend: 'up',
    icon: DollarSign,
    color: 'text-green-600',
    bg: 'bg-green-100',
  },
  {
    title: 'Transacciones',
    value: '45',
    change: '+8.2%',
    trend: 'up',
    icon: ShoppingBag,
    color: 'text-blue-600',
    bg: 'bg-blue-100',
  },
  {
    title: 'Ticket Promedio',
    value: '$276.67',
    change: '+4.1%',
    trend: 'up',
    icon: TrendingUp,
    color: 'text-purple-600',
    bg: 'bg-purple-100',
  },
  {
    title: 'Clientes Atendidos',
    value: '38',
    change: '-2.4%',
    trend: 'down',
    icon: Users,
    color: 'text-orange-600',
    bg: 'bg-orange-100',
  },
];

const recentSales = [
  { id: '1', customer: 'Cliente General', total: 156.50, items: 3, time: '10:45 AM' },
  { id: '2', customer: 'María García', total: 89.00, items: 2, time: '10:32 AM' },
  { id: '3', customer: 'Carlos López', total: 234.75, items: 5, time: '10:15 AM' },
  { id: '4', customer: 'Cliente General', total: 45.00, items: 1, time: '09:58 AM' },
  { id: '5', customer: 'Ana Martínez', total: 312.25, items: 4, time: '09:42 AM' },
];

export default function DashboardPage() {
  const { getLowStockProducts, categories } = useInventoryStore();
  const lowStockProducts = getLowStockProducts();

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Resumen de tu negocio hoy</p>
        </div>
        <Badge variant="outline" className="text-sm">
          {new Date().toLocaleDateString('es-MX', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className={`p-2 rounded-lg ${stat.bg}`}>
                    <stat.icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                  <div
                    className={`flex items-center text-sm ${
                      stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {stat.change}
                    {stat.trend === 'up' ? (
                      <ArrowUpRight className="h-4 w-4 ml-1" />
                    ) : (
                      <ArrowDownRight className="h-4 w-4 ml-1" />
                    )}
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5" />
                Ventas Recientes
              </CardTitle>
              <CardDescription>Últimas 5 transacciones</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentSales.map((sale) => (
                  <div
                    key={sale.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                  >
                    <div>
                      <p className="font-medium">{sale.customer}</p>
                      <p className="text-sm text-muted-foreground">
                        {sale.items} productos • {sale.time}
                      </p>
                    </div>
                    <p className="font-semibold text-green-600">
                      {formatCurrency(sale.total)}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-warning" />
                Stock Bajo
              </CardTitle>
              <CardDescription>
                Productos que necesitan reabastecimiento
              </CardDescription>
            </CardHeader>
            <CardContent>
              {lowStockProducts.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Package className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Todo el inventario está en niveles óptimos</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {lowStockProducts.slice(0, 5).map((product) => (
                    <div
                      key={product.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-red-50 dark:bg-red-950/20"
                    >
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-muted-foreground">
                          SKU: {product.sku}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge variant="destructive">{product.stock} unidades</Badge>
                        <p className="text-xs text-muted-foreground mt-1">
                          Mín: {product.minStock}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Ventas por Categoría</CardTitle>
            <CardDescription>Distribución de ventas del día</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {categories.map((category) => (
                <div
                  key={category.id}
                  className="p-4 rounded-lg border text-center hover:shadow-md transition-shadow"
                >
                  <span className="text-3xl">{category.icon}</span>
                  <p className="font-medium mt-2">{category.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatCurrency(Math.random() * 2000 + 500)}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
