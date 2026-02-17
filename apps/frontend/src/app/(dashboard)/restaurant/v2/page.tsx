'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Utensils,
  Users,
  ClipboardList,
  ChefHat,
  CreditCard,
  Calendar,
  Search,
  Filter,
  Plus,
  Check,
  Clock,
  Sparkles,
  AlertCircle,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { 
  useRestaurantStore, 
  RestaurantTable, 
  TableStatus,
  RestaurantArea 
} from '@/store/restaurant-store';
import { useMultiAuthStore } from '@/store/multi-auth-store';
import { formatCurrency } from '@/lib/utils';
import Link from 'next/link';

const statusConfig: Record<TableStatus, { label: string; color: string; bgColor: string }> = {
  available: { label: 'Disponible', color: 'text-green-700', bgColor: 'bg-green-500' },
  occupied: { label: 'Ocupada', color: 'text-red-700', bgColor: 'bg-red-500' },
  reserved: { label: 'Reservada', color: 'text-amber-700', bgColor: 'bg-amber-500' },
  cleaning: { label: 'Limpieza', color: 'text-blue-700', bgColor: 'bg-blue-500' },
  out_of_service: { label: 'Fuera de Servicio', color: 'text-gray-700', bgColor: 'bg-gray-500' },
};

function NavButton({ 
  active, 
  onClick, 
  icon, 
  label, 
  badge 
}: { 
  active: boolean; 
  onClick: () => void; 
  icon: React.ReactNode; 
  label: string; 
  badge?: number;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-3 rounded-lg transition-all relative ${
        active
          ? 'bg-primary text-primary-foreground shadow-lg'
          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
      }`}
    >
      {icon}
      <span className="font-medium">{label}</span>
      {badge !== undefined && badge > 0 && (
        <span className={`absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
          active ? 'bg-white text-primary' : 'bg-red-500 text-white'
        }`}>
          {badge}
        </span>
      )}
    </button>
  );
}

function StatCard({ 
  title, 
  value, 
  icon, 
  color 
}: { 
  title: string; 
  value: number | string; 
  icon: React.ReactNode; 
  color: string;
}) {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    red: 'bg-red-100 text-red-600',
    purple: 'bg-purple-100 text-purple-600',
    amber: 'bg-amber-100 text-amber-600',
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
          </div>
          <div className={`p-3 rounded-xl ${colorClasses[color]}`}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function TableCard({ 
  table, 
  order,
  onSelect, 
  onCreateOrder 
}: { 
  table: RestaurantTable; 
  order?: any;
  onSelect: () => void; 
  onCreateOrder: () => void;
}) {
  const config = statusConfig[table.status];
  const timeOccupied = table.status === 'occupied' && order?.openedAt
    ? Math.floor((Date.now() - new Date(order.openedAt).getTime()) / 60000)
    : 0;

  return (
    <motion.div
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.98 }}
      onClick={onSelect}
      className={`relative rounded-xl border-2 p-4 cursor-pointer transition-all ${config.bgColor} text-white shadow-lg hover:shadow-xl`}
    >
      {/* Status indicator */}
      <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-white border-2 border-current flex items-center justify-center shadow">
        {table.status === 'available' && <Check className="w-4 h-4 text-green-500" />}
        {table.status === 'occupied' && (
          <span className="text-xs font-bold text-red-500">{table.currentCustomerCount}</span>
        )}
        {table.status === 'reserved' && <Calendar className="w-3 h-3 text-amber-500" />}
        {table.status === 'cleaning' && <Sparkles className="w-3 h-3 text-blue-500" />}
      </div>

      {/* Table info */}
      <div className="text-center">
        <div className="text-3xl font-bold mb-1">{table.tableNumber}</div>
        {table.name && (
          <div className="text-sm opacity-90 mb-2">{table.name}</div>
        )}
        <div className="text-sm opacity-80">
          <Users className="w-3 h-3 inline mr-1" />
          {table.capacity} personas
        </div>

        {/* Occupied info */}
        {table.status === 'occupied' && order && (
          <div className="mt-3 pt-3 border-t border-white/30 space-y-1">
            <div className="text-xs opacity-80">
              <Clock className="w-3 h-3 inline mr-1" />
              {timeOccupied} min
            </div>
            <div className="text-sm font-semibold">
              {formatCurrency(order.totalAmount)}
            </div>
          </div>
        )}

        {/* Quick action */}
        {table.status === 'available' && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onCreateOrder();
            }}
            className="mt-3 px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded-full text-xs font-medium transition-colors"
          >
            <Plus className="w-3 h-3 inline mr-1" />
            Nueva Orden
          </button>
        )}
      </div>
    </motion.div>
  );
}

function NewOrderDialog({
  open,
  onClose,
  table,
  onCreateOrder,
}: {
  open: boolean;
  onClose: () => void;
  table: RestaurantTable | null;
  onCreateOrder: (customerCount: number) => void;
}) {
  const [customerCount, setCustomerCount] = useState(2);
  const { tenantAuth } = useMultiAuthStore();

  if (!table) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nueva Orden - Mesa {table.tableNumber}</DialogTitle>
        </DialogHeader>
        <div className="space-y-6 py-4">
          <div>
            <label className="block text-sm font-medium mb-2">Numero de Comensales</label>
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCustomerCount(Math.max(1, customerCount - 1))}
              >
                -
              </Button>
              <span className="text-3xl font-bold w-16 text-center">{customerCount}</span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCustomerCount(Math.min(table.capacity, customerCount + 1))}
              >
                +
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Capacidad maxima: {table.capacity} personas
            </p>
          </div>

          <div className="p-4 bg-muted rounded-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Mesero</p>
                <p className="font-medium">{tenantAuth.user?.fullName || 'Usuario'}</p>
              </div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={() => onCreateOrder(customerCount)}>
            Abrir Mesa
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function RestaurantDashboardV2() {
  const {
    areas,
    tables,
    orders,
    kitchenTickets,
    activeView,
    setActiveView,
    selectedTable,
    selectTable,
    occupyTable,
    getOrderByTable,
    getActiveOrders,
    getPendingKitchenItems,
  } = useRestaurantStore();

  const { tenantAuth } = useMultiAuthStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<TableStatus | 'all'>('all');
  const [selectedArea, setSelectedArea] = useState<string | null>(null);
  const [showNewOrderDialog, setShowNewOrderDialog] = useState(false);
  const [tableForNewOrder, setTableForNewOrder] = useState<RestaurantTable | null>(null);

  const activeOrders = getActiveOrders();
  const pendingKitchenItems = getPendingKitchenItems();

  const filteredTables = tables.filter(table => {
    if (statusFilter !== 'all' && table.status !== statusFilter) return false;
    if (selectedArea && table.areaId !== selectedArea) return false;
    if (searchTerm && !table.tableNumber.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const stats = {
    total: tables.length,
    available: tables.filter(t => t.status === 'available').length,
    occupied: tables.filter(t => t.status === 'occupied').length,
    reserved: tables.filter(t => t.status === 'reserved').length,
    cleaning: tables.filter(t => t.status === 'cleaning').length,
  };

  const handleCreateOrder = (table: RestaurantTable) => {
    setTableForNewOrder(table);
    setShowNewOrderDialog(true);
  };

  const handleConfirmNewOrder = (customerCount: number) => {
    if (tableForNewOrder) {
      const waiterName = tenantAuth.user?.fullName || 'Mesero';
      occupyTable(tableForNewOrder.id, customerCount, waiterName);
      setShowNewOrderDialog(false);
      setTableForNewOrder(null);
    }
  };

  const handleSelectTable = (table: RestaurantTable) => {
    selectTable(table);
    if (table.status === 'occupied') {
      setActiveView('orders');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white p-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-white/20 rounded-xl">
              <Utensils className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Modo Restaurante</h1>
              <p className="text-sm opacity-90">
                {tenantAuth.tenant?.name} • {new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm opacity-80">Mesero/a</p>
              <p className="font-semibold">{tenantAuth.user?.fullName}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-bold">
              {tenantAuth.user?.fullName?.charAt(0) || 'U'}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white shadow-sm border-b">
        <div className="px-4 py-2 flex items-center gap-2 overflow-x-auto">
          <NavButton
            active={activeView === 'tables'}
            onClick={() => setActiveView('tables')}
            icon={<Utensils className="w-5 h-5" />}
            label="Mesas"
            badge={stats.occupied}
          />
          <NavButton
            active={activeView === 'orders'}
            onClick={() => setActiveView('orders')}
            icon={<ClipboardList className="w-5 h-5" />}
            label="Ordenes"
            badge={activeOrders.length}
          />
          <NavButton
            active={activeView === 'kitchen'}
            onClick={() => setActiveView('kitchen')}
            icon={<ChefHat className="w-5 h-5" />}
            label="Cocina"
            badge={pendingKitchenItems.length}
          />
          <NavButton
            active={activeView === 'billing'}
            onClick={() => setActiveView('billing')}
            icon={<CreditCard className="w-5 h-5" />}
            label="Cobranza"
          />
          <NavButton
            active={activeView === 'reservations'}
            onClick={() => setActiveView('reservations')}
            icon={<Calendar className="w-5 h-5" />}
            label="Reservaciones"
          />
          <div className="flex-1" />
          <Link href="/pos">
            <Button variant="outline" size="sm" className="gap-2">
              <ArrowRight className="w-4 h-4" />
              POS Principal
            </Button>
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        {activeView === 'tables' && (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <StatCard title="Total Mesas" value={stats.total} icon={<Utensils className="w-5 h-5" />} color="blue" />
              <StatCard title="Disponibles" value={stats.available} icon={<Check className="w-5 h-5" />} color="green" />
              <StatCard title="Ocupadas" value={stats.occupied} icon={<Users className="w-5 h-5" />} color="red" />
              <StatCard title="Reservadas" value={stats.reserved} icon={<Calendar className="w-5 h-5" />} color="amber" />
              <StatCard title="Limpieza" value={stats.cleaning} icon={<Sparkles className="w-5 h-5" />} color="purple" />
            </div>

            {/* Filters */}
            <Card>
              <CardContent className="p-4">
                <div className="flex flex-wrap gap-4">
                  <div className="flex-1 min-w-[250px]">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="Buscar mesa..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <Button
                      variant={statusFilter === 'all' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setStatusFilter('all')}
                    >
                      Todas
                    </Button>
                    <Button
                      variant={statusFilter === 'available' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setStatusFilter('available')}
                      className="gap-1"
                    >
                      <div className="w-2 h-2 rounded-full bg-green-500" />
                      Disponibles
                    </Button>
                    <Button
                      variant={statusFilter === 'occupied' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setStatusFilter('occupied')}
                      className="gap-1"
                    >
                      <div className="w-2 h-2 rounded-full bg-red-500" />
                      Ocupadas
                    </Button>
                    <Button
                      variant={statusFilter === 'reserved' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setStatusFilter('reserved')}
                      className="gap-1"
                    >
                      <div className="w-2 h-2 rounded-full bg-amber-500" />
                      Reservadas
                    </Button>
                  </div>
                </div>

                {/* Area Tabs */}
                <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
                  <Button
                    variant={selectedArea === null ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedArea(null)}
                  >
                    Todas las Areas
                  </Button>
                  {areas.filter(a => a.isActive).map((area) => (
                    <Button
                      key={area.id}
                      variant={selectedArea === area.id ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setSelectedArea(area.id)}
                      className="gap-1"
                    >
                      <span>{area.icon}</span>
                      {area.name}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Tables Grid */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2">
                  <Utensils className="w-5 h-5" />
                  Plano del Restaurante
                  <Badge variant="outline" className="ml-2">{filteredTables.length} mesas</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {filteredTables.length === 0 ? (
                  <div className="text-center py-12">
                    <Utensils className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No hay mesas que mostrar</h3>
                    <p className="text-muted-foreground">Ajusta los filtros para ver las mesas</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    <AnimatePresence>
                      {filteredTables.map((table) => {
                        const order = getOrderByTable(table.id);
                        return (
                          <TableCard
                            key={table.id}
                            table={table}
                            order={order}
                            onSelect={() => handleSelectTable(table)}
                            onCreateOrder={() => handleCreateOrder(table)}
                          />
                        );
                      })}
                    </AnimatePresence>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}

        {activeView === 'orders' && (
          <OrdersView />
        )}

        {activeView === 'kitchen' && (
          <KitchenView />
        )}

        {activeView === 'billing' && (
          <BillingView />
        )}

        {activeView === 'reservations' && (
          <ReservationsView />
        )}
      </div>

      {/* New Order Dialog */}
      <NewOrderDialog
        open={showNewOrderDialog}
        onClose={() => {
          setShowNewOrderDialog(false);
          setTableForNewOrder(null);
        }}
        table={tableForNewOrder}
        onCreateOrder={handleConfirmNewOrder}
      />
    </div>
  );
}

// Placeholder components for other views
function OrdersView() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ClipboardList className="w-5 h-5" />
          Ordenes Activas
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">
          Selecciona una mesa ocupada para ver o modificar la orden.
        </p>
        <Link href="/restaurant/v2/order">
          <Button className="mt-4">Ir a Toma de Ordenes</Button>
        </Link>
      </CardContent>
    </Card>
  );
}

function KitchenView() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ChefHat className="w-5 h-5" />
          Pantalla de Cocina
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Link href="/restaurant/v2/kitchen">
          <Button>Abrir Pantalla de Cocina</Button>
        </Link>
      </CardContent>
    </Card>
  );
}

function BillingView() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="w-5 h-5" />
          Cobranza
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Link href="/restaurant/v2/billing">
          <Button>Ir a Cobranza</Button>
        </Link>
      </CardContent>
    </Card>
  );
}

function ReservationsView() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Reservaciones
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Gestiona las reservaciones del restaurante.</p>
      </CardContent>
    </Card>
  );
}
