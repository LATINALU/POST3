'use client';

import { useState, useMemo } from 'react';
import {
  Search,
  CheckCircle,
  Users,
  Clock,
  Sparkles,
  HelpCircle,
  User,
  DollarSign,
  TrendingUp,
  Star,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { RestaurantTable, RestaurantOrder } from '@/store/restaurant-store';

type TableFilter = 'all' | 'available' | 'occupied' | 'reserved' | 'cleaning';

interface RestaurantSidebarProps {
  tables: RestaurantTable[];
  orders: RestaurantOrder[];
  selectedTable: RestaurantTable | null;
  onTableSelect: (table: RestaurantTable | null) => void;
  activeModule: string;
}

const tableFilters: { id: TableFilter; name: string; color: string }[] = [
  { id: 'all', name: 'Todas', color: 'bg-gray-600' },
  { id: 'available', name: 'Libres', color: 'bg-green-500' },
  { id: 'occupied', name: 'Ocupadas', color: 'bg-red-500' },
  { id: 'reserved', name: 'Reservadas', color: 'bg-yellow-500' },
  { id: 'cleaning', name: 'Limpieza', color: 'bg-blue-500' },
];

function getTableStatusIcon(status: string) {
  switch (status) {
    case 'available':
      return <CheckCircle className="w-4 h-4 text-green-400" />;
    case 'occupied':
      return <Users className="w-4 h-4 text-red-400" />;
    case 'reserved':
      return <Clock className="w-4 h-4 text-yellow-400" />;
    case 'cleaning':
      return <Sparkles className="w-4 h-4 text-blue-400" />;
    default:
      return <HelpCircle className="w-4 h-4 text-gray-400" />;
  }
}

function getTimeElapsed(date: Date): string {
  const now = new Date();
  const diff = Math.floor((now.getTime() - new Date(date).getTime()) / 60000);
  if (diff < 60) return `${diff} min`;
  const hours = Math.floor(diff / 60);
  const mins = diff % 60;
  return `${hours}h ${mins}m`;
}

export function RestaurantSidebar({
  tables,
  orders,
  selectedTable,
  onTableSelect,
  activeModule,
}: RestaurantSidebarProps) {
  const [filter, setFilter] = useState<TableFilter>('all');
  const [search, setSearch] = useState('');

  const getOrderForTable = (tableId: string): RestaurantOrder | undefined => {
    return orders.find(o => o.tableId === tableId && o.status !== 'closed');
  };

  const filteredTables = useMemo(() => {
    return tables.filter(table => {
      if (filter !== 'all' && table.status !== filter) return false;
      if (search && !table.tableNumber.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [tables, filter, search]);

  const stats = useMemo(() => {
    const occupied = tables.filter(t => t.status === 'occupied').length;
    const totalSales = orders
      .filter(o => o.status === 'closed')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    const totalOrders = orders.filter(o => 
      new Date(o.openedAt).toDateString() === new Date().toDateString()
    ).length;

    return {
      occupied,
      totalSales,
      totalOrders,
      avgRating: 4.2,
    };
  }, [tables, orders]);

  return (
    <aside className="w-80 bg-gray-800 border-r border-gray-700 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white">Mesas</h2>
          <span className="text-sm text-gray-400">{filteredTables.length} mesas</span>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Buscar mesa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
          />
        </div>

        {/* Quick Filters */}
        <div className="flex flex-wrap gap-2">
          {tableFilters.map((filterItem) => (
            <button
              key={filterItem.id}
              onClick={() => setFilter(filterItem.id)}
              className={cn(
                'px-3 py-1 text-xs rounded-full flex items-center transition-colors',
                filter === filterItem.id
                  ? `${filterItem.color} text-white`
                  : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
              )}
            >
              <div className={cn('w-2 h-2 rounded-full mr-2', filterItem.color)}></div>
              {filterItem.name}
            </button>
          ))}
        </div>
      </div>

      {/* Table List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {filteredTables.map((table) => {
          const order = getOrderForTable(table.id);
          const isSelected = selectedTable?.id === table.id;

          return (
            <button
              key={table.id}
              onClick={() => onTableSelect(isSelected ? null : table)}
              className={cn(
                'w-full p-3 rounded-lg text-left transition-all',
                isSelected
                  ? 'ring-2 ring-orange-500 bg-gray-700'
                  : 'bg-gray-800/50 hover:bg-gray-700'
              )}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center">
                  <div className={cn(
                    'p-2 rounded-lg mr-3',
                    table.status === 'available' ? 'bg-green-900/50' :
                    table.status === 'occupied' ? 'bg-red-900/50' :
                    table.status === 'reserved' ? 'bg-yellow-900/50' : 'bg-blue-900/50'
                  )}>
                    {getTableStatusIcon(table.status)}
                  </div>
                  <div>
                    <h3 className="font-bold text-white">Mesa {table.tableNumber}</h3>
                    <p className="text-xs text-gray-400">{table.areaId}</p>
                  </div>
                </div>

                <div className="text-right">
                  {order && (
                    <>
                      <div className="text-lg font-bold text-green-400">
                        ${order.totalAmount.toFixed(2)}
                      </div>
                      <div className="text-xs text-gray-400">
                        {order.customerCount} personas
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Additional Info */}
              <div className="flex items-center justify-between text-xs text-gray-400">
                <div className="flex items-center space-x-3">
                  <span className="flex items-center">
                    <User className="w-3 h-3 mr-1" />
                    {table.capacity}
                  </span>

                  {order && (
                    <span className="flex items-center">
                      <Clock className="w-3 h-3 mr-1" />
                      {getTimeElapsed(order.openedAt)}
                    </span>
                  )}
                </div>

                {order && (
                  <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded-full">
                    #{order.orderNumber}
                  </span>
                )}
              </div>

              {/* Order Status */}
              {order && (
                <div className="mt-2 pt-2 border-t border-gray-700">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">Estado:</span>
                    <span className={cn(
                      'text-xs px-2 py-0.5 rounded-full',
                      order.status === 'kitchen' ? 'bg-red-500/20 text-red-400' :
                      order.status === 'ready' ? 'bg-green-500/20 text-green-400' :
                      'bg-yellow-500/20 text-yellow-400'
                    )}>
                      {order.status === 'kitchen' ? 'En cocina' :
                       order.status === 'ready' ? 'Listo' :
                       order.status === 'open' ? 'Abierta' : order.status}
                    </span>
                  </div>
                </div>
              )}
            </button>
          );
        })}

        {filteredTables.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No hay mesas que coincidan</p>
          </div>
        )}
      </div>

      {/* Quick Stats */}
      <div className="p-4 border-t border-gray-700">
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gray-700/50 p-3 rounded-lg">
            <div className="flex items-center justify-between">
              <Users className="w-4 h-4 text-red-400" />
              <span className="text-xl font-bold text-white">{stats.occupied}</span>
            </div>
            <div className="text-xs text-gray-400 mt-1">Ocupadas</div>
          </div>
          <div className="bg-gray-700/50 p-3 rounded-lg">
            <div className="flex items-center justify-between">
              <DollarSign className="w-4 h-4 text-green-400" />
              <span className="text-xl font-bold text-white">${stats.totalSales.toFixed(0)}</span>
            </div>
            <div className="text-xs text-gray-400 mt-1">Ventas Hoy</div>
          </div>
          <div className="bg-gray-700/50 p-3 rounded-lg">
            <div className="flex items-center justify-between">
              <TrendingUp className="w-4 h-4 text-blue-400" />
              <span className="text-xl font-bold text-white">{stats.totalOrders}</span>
            </div>
            <div className="text-xs text-gray-400 mt-1">Órdenes</div>
          </div>
          <div className="bg-gray-700/50 p-3 rounded-lg">
            <div className="flex items-center justify-between">
              <Star className="w-4 h-4 text-yellow-400" />
              <span className="text-xl font-bold text-white">{stats.avgRating}</span>
            </div>
            <div className="text-xs text-gray-400 mt-1">Rating</div>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default RestaurantSidebar;
