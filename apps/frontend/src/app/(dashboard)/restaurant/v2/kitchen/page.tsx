'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChefHat,
  Clock,
  Users,
  Utensils,
  Flame,
  Wine,
  Cake,
  Check,
  Play,
  Bell,
  Volume2,
  VolumeX,
  Filter,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  useRestaurantStore,
  KitchenTicket,
  OrderItem,
  PreparationZone,
} from '@/store/restaurant-store';
import Link from 'next/link';

const zoneConfig: Record<PreparationZone, { label: string; icon: React.ReactNode; color: string; bgColor: string }> = {
  kitchen: { label: 'Cocina', icon: <Utensils className="w-5 h-5" />, color: 'text-red-600', bgColor: 'bg-red-500' },
  grill: { label: 'Parrilla', icon: <Flame className="w-5 h-5" />, color: 'text-orange-600', bgColor: 'bg-orange-500' },
  bar: { label: 'Bar', icon: <Wine className="w-5 h-5" />, color: 'text-blue-600', bgColor: 'bg-blue-500' },
  desserts: { label: 'Postres', icon: <Cake className="w-5 h-5" />, color: 'text-pink-600', bgColor: 'bg-pink-500' },
};

function TicketCard({
  ticket,
  onAcknowledge,
  onMarkReady,
  onUpdateItemStatus,
}: {
  ticket: KitchenTicket;
  onAcknowledge: () => void;
  onMarkReady: () => void;
  onUpdateItemStatus: (itemId: string, status: 'preparing' | 'ready') => void;
}) {
  const zone = zoneConfig[ticket.zone];
  const timeElapsed = Math.floor((Date.now() - new Date(ticket.createdAt).getTime()) / 60000);
  const isUrgent = timeElapsed > 15;
  const allReady = ticket.items.every(i => i.status === 'ready');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className={`bg-white rounded-xl shadow-lg overflow-hidden ${
        isUrgent ? 'ring-2 ring-red-500 animate-pulse' : ''
      }`}
    >
      {/* Header */}
      <div className={`${zone.bgColor} text-white p-4`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {zone.icon}
            <div>
              <div className="font-bold text-lg">Mesa {ticket.tableNumber}</div>
              <div className="text-sm opacity-90">#{ticket.orderNumber}</div>
            </div>
          </div>
          <div className="text-right">
            <div className={`text-2xl font-bold ${isUrgent ? 'text-yellow-300' : ''}`}>
              {timeElapsed}
            </div>
            <div className="text-xs opacity-80">minutos</div>
          </div>
        </div>
        
        {ticket.priority === 'rush' && (
          <Badge className="mt-2 bg-yellow-500 text-black">
            <AlertTriangle className="w-3 h-3 mr-1" />
            URGENTE
          </Badge>
        )}
      </div>

      {/* Items */}
      <div className="p-4 space-y-3">
        {ticket.items.map((item) => (
          <div
            key={item.id}
            className={`p-3 rounded-lg border-2 transition-colors ${
              item.status === 'ready' 
                ? 'border-green-500 bg-green-50' 
                : item.status === 'preparing'
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200'
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="font-bold text-lg">
                  {item.quantity} × {item.productName}
                </div>
                {item.modifications.length > 0 && (
                  <div className="text-sm text-muted-foreground mt-1">
                    {item.modifications.map(m => m.optionName).join(', ')}
                  </div>
                )}
                {item.specialInstructions && (
                  <div className="text-sm text-amber-600 font-medium mt-1 p-2 bg-amber-50 rounded">
                    ⚠️ {item.specialInstructions}
                  </div>
                )}
              </div>
              <Badge
                variant={
                  item.status === 'ready' ? 'default' :
                  item.status === 'preparing' ? 'secondary' : 'outline'
                }
              >
                {item.status === 'ready' ? 'Listo' :
                 item.status === 'preparing' ? 'Preparando' : 'Pendiente'}
              </Badge>
            </div>

            {/* Item Actions */}
            <div className="flex gap-2 mt-3">
              {item.status === 'ordered' && (
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => onUpdateItemStatus(item.id, 'preparing')}
                >
                  <Play className="w-4 h-4 mr-1" />
                  Iniciar
                </Button>
              )}
              {item.status === 'preparing' && (
                <Button
                  size="sm"
                  className="flex-1 bg-green-500 hover:bg-green-600"
                  onClick={() => onUpdateItemStatus(item.id, 'ready')}
                >
                  <Check className="w-4 h-4 mr-1" />
                  Listo
                </Button>
              )}
              {item.status === 'ready' && (
                <div className="flex-1 text-center text-green-600 font-medium py-1">
                  ✓ Completado
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="p-4 bg-gray-50 border-t flex gap-2">
        {ticket.status === 'pending' && (
          <Button
            className="flex-1"
            onClick={onAcknowledge}
          >
            <Bell className="w-4 h-4 mr-2" />
            Recibido
          </Button>
        )}
        {ticket.status === 'preparing' && allReady && (
          <Button
            className="flex-1 bg-green-500 hover:bg-green-600"
            onClick={onMarkReady}
          >
            <Check className="w-4 h-4 mr-2" />
            Orden Completa
          </Button>
        )}
        {ticket.status === 'preparing' && !allReady && (
          <div className="flex-1 text-center text-muted-foreground py-2">
            {ticket.items.filter(i => i.status === 'ready').length} / {ticket.items.length} listos
          </div>
        )}
        {ticket.status === 'ready' && (
          <div className="flex-1 text-center text-green-600 font-bold py-2">
            ✓ LISTO PARA SERVIR
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default function KitchenDisplayPage() {
  const {
    kitchenTickets,
    kitchenFilter,
    setKitchenFilter,
    acknowledgeTicket,
    markTicketReady,
    updateKitchenItemStatus,
  } = useRestaurantStore();

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const filteredTickets = kitchenTickets.filter(ticket => {
    if (kitchenFilter === 'all') return ticket.status !== 'ready';
    return ticket.zone === kitchenFilter && ticket.status !== 'ready';
  });

  const readyTickets = kitchenTickets.filter(t => t.status === 'ready');

  const stats = {
    pending: kitchenTickets.filter(t => t.status === 'pending').length,
    preparing: kitchenTickets.filter(t => t.status === 'preparing').length,
    ready: readyTickets.length,
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-600 to-red-600 p-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <ChefHat className="w-10 h-10" />
            <div>
              <h1 className="text-2xl font-bold">Pantalla de Cocina</h1>
              <p className="text-sm opacity-90">
                {currentTime.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Stats */}
            <div className="flex gap-4 mr-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-300">{stats.pending}</div>
                <div className="text-xs opacity-80">Pendientes</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-300">{stats.preparing}</div>
                <div className="text-xs opacity-80">Preparando</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-300">{stats.ready}</div>
                <div className="text-xs opacity-80">Listos</div>
              </div>
            </div>

            <Button
              variant="outline"
              size="icon"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="bg-white/10 border-white/20 hover:bg-white/20"
            >
              {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </Button>

            <Link href="/restaurant/v2">
              <Button variant="outline" className="bg-white/10 border-white/20 hover:bg-white/20">
                Volver
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Zone Filters */}
      <div className="bg-gray-800 p-4 border-b border-gray-700">
        <div className="flex gap-2 flex-wrap">
          <Button
            variant={kitchenFilter === 'all' ? 'default' : 'outline'}
            onClick={() => setKitchenFilter('all')}
            className={kitchenFilter === 'all' ? '' : 'bg-gray-700 border-gray-600 hover:bg-gray-600'}
          >
            <Filter className="w-4 h-4 mr-2" />
            Todas las Zonas
          </Button>
          {(Object.entries(zoneConfig) as [PreparationZone, typeof zoneConfig[PreparationZone]][]).map(([zone, config]) => {
            const count = kitchenTickets.filter(t => t.zone === zone && t.status !== 'ready').length;
            return (
              <Button
                key={zone}
                variant={kitchenFilter === zone ? 'default' : 'outline'}
                onClick={() => setKitchenFilter(zone)}
                className={`gap-2 ${
                  kitchenFilter === zone 
                    ? config.bgColor 
                    : 'bg-gray-700 border-gray-600 hover:bg-gray-600'
                }`}
              >
                {config.icon}
                {config.label}
                {count > 0 && (
                  <Badge variant="secondary" className="ml-1">
                    {count}
                  </Badge>
                )}
              </Button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {filteredTickets.length === 0 ? (
          <div className="text-center py-20">
            <ChefHat className="w-24 h-24 mx-auto mb-6 opacity-30" />
            <h2 className="text-2xl font-bold mb-2">Sin ordenes pendientes</h2>
            <p className="text-gray-400">Las nuevas ordenes apareceran aqui automaticamente</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            <AnimatePresence>
              {filteredTickets.map((ticket) => (
                <TicketCard
                  key={ticket.id}
                  ticket={ticket}
                  onAcknowledge={() => acknowledgeTicket(ticket.id)}
                  onMarkReady={() => markTicketReady(ticket.id)}
                  onUpdateItemStatus={(itemId, status) => 
                    updateKitchenItemStatus(ticket.id, itemId, status)
                  }
                />
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Ready Orders Banner */}
        {readyTickets.length > 0 && (
          <div className="fixed bottom-0 left-0 right-0 bg-green-600 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell className="w-6 h-6 animate-bounce" />
                <span className="font-bold text-lg">
                  {readyTickets.length} orden(es) lista(s) para servir
                </span>
              </div>
              <div className="flex gap-2">
                {readyTickets.slice(0, 5).map((ticket) => (
                  <Badge key={ticket.id} className="bg-white text-green-600 text-lg px-3 py-1">
                    Mesa {ticket.tableNumber}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
