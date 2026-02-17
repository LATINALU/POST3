'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpDown,
  ArrowLeft,
  Search,
  Filter,
  Download,
  Calendar,
  Package,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  Truck,
  AlertTriangle,
  User,
  MapPin,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAdvancedInventoryStore, InventoryMovement, MovementType } from '@/store/advanced-inventory-store';
import { formatCurrency } from '@/lib/utils';
import Link from 'next/link';

const movementTypeConfig: Record<MovementType, { label: string; icon: React.ElementType; color: string }> = {
  purchase: { label: 'Compra', icon: Truck, color: 'text-green-500 bg-green-500/10' },
  sale: { label: 'Venta', icon: ArrowDown, color: 'text-blue-500 bg-blue-500/10' },
  return: { label: 'Devolucion', icon: RefreshCw, color: 'text-amber-500 bg-amber-500/10' },
  adjustment: { label: 'Ajuste', icon: ArrowUpDown, color: 'text-purple-500 bg-purple-500/10' },
  transfer: { label: 'Transferencia', icon: ArrowUpDown, color: 'text-cyan-500 bg-cyan-500/10' },
  loss: { label: 'Perdida', icon: AlertTriangle, color: 'text-red-500 bg-red-500/10' },
  initial: { label: 'Inicial', icon: Package, color: 'text-gray-500 bg-gray-500/10' },
};

export default function InventoryMovementsPage() {
  const { movements, products } = useAdvancedInventoryStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<MovementType | 'all'>('all');
  const [dateRange, setDateRange] = useState({ from: '', to: '' });

  const filteredMovements = movements.filter((mov) => {
    const matchesSearch = !searchTerm ||
      mov.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mov.productSku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mov.referenceNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || mov.movementType === typeFilter;
    return matchesSearch && matchesType;
  });

  const stats = {
    totalIn: movements.filter(m => m.quantity > 0).reduce((sum, m) => sum + m.quantity, 0),
    totalOut: movements.filter(m => m.quantity < 0).reduce((sum, m) => sum + Math.abs(m.quantity), 0),
    totalValue: movements.reduce((sum, m) => sum + Math.abs(m.totalAmount), 0),
    movementsToday: movements.filter(m => {
      const today = new Date();
      const movDate = new Date(m.movementDate);
      return movDate.toDateString() === today.toDateString();
    }).length,
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('es-MX', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/inventory/advanced">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <ArrowUpDown className="h-6 w-6" />
              Movimientos de Inventario
            </h1>
            <p className="text-muted-foreground">Historial de entradas, salidas y ajustes</p>
          </div>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="h-4 w-4" />
          Exportar
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/10">
                <ArrowUp className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Entradas</p>
                <p className="text-xl font-bold text-green-500">+{stats.totalIn}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-500/10">
                <ArrowDown className="h-5 w-5 text-red-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Salidas</p>
                <p className="text-xl font-bold text-red-500">-{stats.totalOut}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Package className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Valor Total</p>
                <p className="text-xl font-bold">{formatCurrency(stats.totalValue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-500/10">
                <Calendar className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Hoy</p>
                <p className="text-xl font-bold">{stats.movementsToday}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por producto, SKU o referencia..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as any)}
          className="h-10 px-3 rounded-md border bg-background min-w-[150px]"
        >
          <option value="all">Todos los tipos</option>
          <option value="purchase">Compras</option>
          <option value="sale">Ventas</option>
          <option value="return">Devoluciones</option>
          <option value="adjustment">Ajustes</option>
          <option value="transfer">Transferencias</option>
          <option value="loss">Perdidas</option>
        </select>
        <Button variant="outline" size="icon">
          <Filter className="h-4 w-4" />
        </Button>
      </div>

      {/* Movements List */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-4 font-medium text-sm">Fecha</th>
                  <th className="text-left p-4 font-medium text-sm">Tipo</th>
                  <th className="text-left p-4 font-medium text-sm">Producto</th>
                  <th className="text-left p-4 font-medium text-sm">Ubicacion</th>
                  <th className="text-right p-4 font-medium text-sm">Cantidad</th>
                  <th className="text-right p-4 font-medium text-sm">Valor</th>
                  <th className="text-left p-4 font-medium text-sm">Usuario</th>
                  <th className="text-left p-4 font-medium text-sm">Referencia</th>
                </tr>
              </thead>
              <tbody>
                {filteredMovements.map((movement, index) => {
                  const config = movementTypeConfig[movement.movementType];
                  const Icon = config.icon;
                  const isPositive = movement.quantity > 0;

                  return (
                    <motion.tr
                      key={movement.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.03 }}
                      className="border-b hover:bg-muted/30 transition-colors"
                    >
                      <td className="p-4 text-sm">
                        {formatDate(movement.movementDate)}
                      </td>
                      <td className="p-4">
                        <Badge variant="outline" className={config.color}>
                          <Icon className="h-3 w-3 mr-1" />
                          {config.label}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <div>
                          <p className="font-medium">{movement.productName}</p>
                          <p className="text-xs text-muted-foreground">{movement.productSku}</p>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1 text-sm">
                          {movement.fromLocationName && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {movement.fromLocationName}
                            </span>
                          )}
                          {movement.fromLocationName && movement.toLocationName && (
                            <span className="text-muted-foreground mx-1">→</span>
                          )}
                          {movement.toLocationName && !movement.fromLocationName && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {movement.toLocationName}
                            </span>
                          )}
                          {movement.toLocationName && movement.fromLocationName && (
                            <span>{movement.toLocationName}</span>
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        <span className={`font-medium ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
                          {isPositive ? '+' : ''}{movement.quantity}
                        </span>
                      </td>
                      <td className="p-4 text-right font-medium">
                        {formatCurrency(Math.abs(movement.totalAmount))}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2 text-sm">
                          <User className="h-3 w-3 text-muted-foreground" />
                          {movement.userName}
                        </div>
                      </td>
                      <td className="p-4">
                        {movement.referenceNumber ? (
                          <code className="text-xs bg-muted px-2 py-1 rounded">
                            {movement.referenceNumber}
                          </code>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filteredMovements.length === 0 && (
            <div className="p-12 text-center">
              <ArrowUpDown className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="font-semibold mb-2">No se encontraron movimientos</h3>
              <p className="text-muted-foreground text-sm">
                {searchTerm || typeFilter !== 'all' 
                  ? 'Intenta con otros filtros' 
                  : 'Los movimientos apareceran aqui'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
