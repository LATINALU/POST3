'use client';

import { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Clock,
  Users,
  DollarSign,
  ChefHat,
  Check,
  XCircle,
  Eye,
  MoreVertical,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRestaurantStore, RestaurantOrder } from '@/store/restaurant-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type OrderFilter = 'all' | 'active' | 'kitchen' | 'ready' | 'billing' | 'paid';

const filterConfig: { id: OrderFilter; name: string; color: string }[] = [
  { id: 'all', name: 'Todas', color: 'bg-gray-600' },
  { id: 'active', name: 'Activas', color: 'bg-blue-500' },
  { id: 'kitchen', name: 'En Cocina', color: 'bg-orange-500' },
  { id: 'ready', name: 'Listas', color: 'bg-green-500' },
  { id: 'billing', name: 'Por Cobrar', color: 'bg-purple-500' },
  { id: 'paid', name: 'Pagadas', color: 'bg-gray-500' },
];

export function OrderManager() {
  const { orders, tables } = useRestaurantStore();
  const [filter, setFilter] = useState<OrderFilter>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<RestaurantOrder | null>(null);

  const getTableNumber = (tableId: string) => {
    const table = tables.find(t => t.id === tableId);
    return table?.tableNumber || 'N/A';
  };

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      // Filter by status
      if (filter !== 'all' && order.status !== filter) return false;
      
      // Filter by search term
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        const matchesNumber = order.orderNumber.toLowerCase().includes(searchLower);
        const matchesTable = getTableNumber(order.tableId).toLowerCase().includes(searchLower);
        const matchesWaiter = order.waiterName.toLowerCase().includes(searchLower);
        if (!matchesNumber && !matchesTable && !matchesWaiter) return false;
      }
      
      return true;
    }).sort((a, b) => new Date(b.openedAt).getTime() - new Date(a.openedAt).getTime());
  }, [orders, filter, searchTerm, tables]);

  const stats = useMemo(() => ({
    total: orders.length,
    active: orders.filter(o => o.status === 'active').length,
    kitchen: orders.filter(o => o.status === 'kitchen').length,
    ready: orders.filter(o => o.status === 'ready').length,
    totalSales: orders.filter(o => o.status === 'paid').reduce((sum, o) => sum + o.totalAmount, 0),
  }), [orders]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'draft': return <span className="px-2 py-1 bg-gray-500/20 text-gray-400 rounded-full text-xs">Borrador</span>;
      case 'active': return <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs">Activa</span>;
      case 'kitchen': return <span className="px-2 py-1 bg-orange-500/20 text-orange-400 rounded-full text-xs">En Cocina</span>;
      case 'ready': return <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded-full text-xs">Lista</span>;
      case 'served': return <span className="px-2 py-1 bg-teal-500/20 text-teal-400 rounded-full text-xs">Servida</span>;
      case 'billing': return <span className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded-full text-xs">Cobrando</span>;
      case 'paid': return <span className="px-2 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-xs">Pagada</span>;
      case 'cancelled': return <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded-full text-xs">Cancelada</span>;
      default: return <span className="px-2 py-1 bg-gray-500/20 text-gray-400 rounded-full text-xs">{status}</span>;
    }
  };

  const getElapsedTime = (date: Date) => {
    const diff = Math.floor((Date.now() - new Date(date).getTime()) / 60000);
    if (diff < 60) return `${diff} min`;
    const hours = Math.floor(diff / 60);
    const mins = diff % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <div className="h-full bg-gradient-to-br from-gray-900 to-gray-800 text-white flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-700">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold">Gestión de Órdenes</h1>
            <p className="text-gray-400">{filteredOrders.length} órdenes encontradas</p>
          </div>

          <div className="flex space-x-4">
            <div className="text-center px-4 py-2 bg-blue-500/20 rounded-lg">
              <div className="text-xl font-bold text-blue-400">{stats.active}</div>
              <div className="text-xs text-gray-400">Activas</div>
            </div>
            <div className="text-center px-4 py-2 bg-orange-500/20 rounded-lg">
              <div className="text-xl font-bold text-orange-400">{stats.kitchen}</div>
              <div className="text-xs text-gray-400">En Cocina</div>
            </div>
            <div className="text-center px-4 py-2 bg-green-500/20 rounded-lg">
              <div className="text-xl font-bold text-green-400">${stats.totalSales.toFixed(0)}</div>
              <div className="text-xs text-gray-400">Ventas</div>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="flex items-center justify-between">
          <div className="flex space-x-2">
            {filterConfig.map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={cn(
                  'px-4 py-2 rounded-lg transition-colors text-sm font-medium',
                  filter === f.id
                    ? `${f.color} text-white`
                    : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                )}
              >
                {f.name}
              </button>
            ))}
          </div>

          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Buscar orden..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-gray-700 border-gray-600 text-white placeholder-gray-400"
            />
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="bg-gray-800 rounded-xl overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-900">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Orden
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Mesa
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Mesero
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Items
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Tiempo
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-4 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {filteredOrders.map((order) => (
                <tr
                  key={order.id}
                  className="hover:bg-gray-700/50 transition-colors cursor-pointer"
                  onClick={() => setSelectedOrder(order)}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-white">#{order.orderNumber}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-gray-700 rounded-lg flex items-center justify-center mr-2">
                        <Users className="w-4 h-4 text-gray-400" />
                      </div>
                      <div>
                        <div className="font-medium text-white">Mesa {getTableNumber(order.tableId)}</div>
                        <div className="text-xs text-gray-400">{order.customerCount} personas</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-300">
                    {order.waiterName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <span className="font-medium text-white">{order.items.length}</span>
                      <span className="text-gray-400 ml-1">items</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <DollarSign className="w-4 h-4 text-green-400 mr-1" />
                      <span className="font-bold text-green-400">{order.totalAmount.toFixed(2)}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-gray-300">
                      <Clock className="w-4 h-4 mr-1 text-gray-400" />
                      {getElapsedTime(order.openedAt)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(order.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-gray-400 hover:text-white"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-gray-400 hover:text-white"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredOrders.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <ChefHat className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No hay órdenes que coincidan</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default OrderManager;
