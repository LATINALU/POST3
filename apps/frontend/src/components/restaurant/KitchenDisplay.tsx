'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChefHat,
  Flame,
  Droplets,
  Salad,
  Cake,
  Wine,
  Grid,
  AlertTriangle,
  CheckCircle,
  Printer,
  Clock,
  Play,
  Check,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  useRestaurantStore,
  KitchenTicket,
  PreparationZone,
} from '@/store/restaurant-store';
import { Button } from '@/components/ui/button';

const stationConfig: Record<PreparationZone | 'all', { name: string; icon: React.ReactNode; color: string }> = {
  all: { name: 'Todas', icon: <Grid className="w-5 h-5" />, color: 'bg-gray-600' },
  kitchen: { name: 'Cocina', icon: <Flame className="w-5 h-5" />, color: 'bg-red-500' },
  grill: { name: 'Parrilla', icon: <Flame className="w-5 h-5" />, color: 'bg-orange-500' },
  bar: { name: 'Bar', icon: <Wine className="w-5 h-5" />, color: 'bg-blue-500' },
  desserts: { name: 'Postres', icon: <Cake className="w-5 h-5" />, color: 'bg-pink-500' },
};

export function KitchenDisplay() {
  const {
    kitchenTickets,
    kitchenFilter,
    setKitchenFilter,
    acknowledgeTicket,
    markTicketReady,
    updateKitchenItemStatus,
  } = useRestaurantStore();

  const [urgentMode, setUrgentMode] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const filteredTickets = kitchenTickets.filter(ticket => {
    if (ticket.status === 'ready') return false;
    if (kitchenFilter !== 'all' && ticket.zone !== kitchenFilter) return false;
    if (urgentMode && ticket.priority !== 'rush') return false;
    return true;
  });

  const readyTickets = kitchenTickets.filter(t => t.status === 'ready');

  const getElapsedTime = (createdAt: Date) => {
    return Math.floor((currentTime.getTime() - new Date(createdAt).getTime()) / 60000);
  };

  const stats = {
    pending: kitchenTickets.filter(t => t.status === 'pending').length,
    preparing: kitchenTickets.filter(t => t.status === 'preparing').length,
    ready: readyTickets.length,
    totalItems: kitchenTickets.reduce((sum, t) => sum + t.items.length, 0),
  };

  return (
    <div className="h-full bg-gradient-to-br from-gray-900 to-black text-white flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-800">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold flex items-center">
              <ChefHat className="w-8 h-8 mr-3 text-orange-400" />
              Pantalla de Cocina
            </h1>
            <p className="text-gray-400 mt-1">
              Órdenes en tiempo real • {currentTime.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>

          <div className="flex items-center space-x-4">
            {/* Urgent Mode Toggle */}
            <button
              onClick={() => setUrgentMode(!urgentMode)}
              className={cn(
                'px-6 py-3 rounded-lg font-bold flex items-center transition-all',
                urgentMode
                  ? 'bg-gradient-to-r from-red-600 to-orange-600 animate-pulse'
                  : 'bg-gray-800 hover:bg-gray-700'
              )}
            >
              <AlertTriangle className="w-5 h-5 mr-2" />
              Sólo Urgentes
            </button>

            {/* Stats */}
            <div className="flex space-x-4">
              <div className="text-center px-4 py-2 bg-yellow-500/20 rounded-lg">
                <div className="text-2xl font-bold text-yellow-400">{stats.pending}</div>
                <div className="text-xs text-gray-400">Pendientes</div>
              </div>
              <div className="text-center px-4 py-2 bg-blue-500/20 rounded-lg">
                <div className="text-2xl font-bold text-blue-400">{stats.preparing}</div>
                <div className="text-xs text-gray-400">Preparando</div>
              </div>
              <div className="text-center px-4 py-2 bg-green-500/20 rounded-lg">
                <div className="text-2xl font-bold text-green-400">{stats.ready}</div>
                <div className="text-xs text-gray-400">Listos</div>
              </div>
            </div>
          </div>
        </div>

        {/* Station Filters */}
        <div className="flex space-x-2">
          {(Object.entries(stationConfig) as [PreparationZone | 'all', typeof stationConfig['all']][]).map(([zone, config]) => {
            const count = zone === 'all'
              ? kitchenTickets.filter(t => t.status !== 'ready').length
              : kitchenTickets.filter(t => t.zone === zone && t.status !== 'ready').length;

            return (
              <button
                key={zone}
                onClick={() => setKitchenFilter(zone)}
                className={cn(
                  'flex items-center space-x-2 px-4 py-3 rounded-lg transition-all',
                  kitchenFilter === zone
                    ? `${config.color} text-white shadow-lg`
                    : 'bg-gray-800 hover:bg-gray-700 text-gray-300'
                )}
              >
                {config.icon}
                <span>{config.name}</span>
                {count > 0 && (
                  <span className="ml-2 bg-white/20 px-2 py-0.5 rounded text-xs font-bold">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tickets Grid */}
      <div className="flex-1 overflow-y-auto p-6">
        {filteredTickets.length === 0 ? (
          <div className="text-center py-20">
            <div className="inline-block p-8 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl">
              <ChefHat className="w-24 h-24 mx-auto mb-6 text-gray-600" />
              <h3 className="text-2xl font-bold mb-2">¡Todo al día!</h3>
              <p className="text-gray-400">No hay órdenes pendientes</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            <AnimatePresence>
              {filteredTickets.map((ticket) => {
                const elapsedMinutes = getElapsedTime(ticket.createdAt);
                const isDelayed = elapsedMinutes > 30;
                const allReady = ticket.items.every(i => i.status === 'ready');
                const zoneConfig = stationConfig[ticket.zone];

                return (
                  <motion.div
                    key={ticket.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className={cn(
                      'rounded-xl shadow-2xl overflow-hidden border-2',
                      ticket.priority === 'rush'
                        ? 'border-red-500 bg-gradient-to-br from-red-900/30 to-red-800/20'
                        : isDelayed
                        ? 'border-yellow-500 bg-gradient-to-br from-yellow-900/30 to-yellow-800/20'
                        : 'border-gray-700 bg-gradient-to-br from-gray-800 to-gray-900'
                    )}
                  >
                    {/* Ticket Header */}
                    <div className={cn('p-4 border-b border-gray-700', zoneConfig.color)}>
                      <div className="flex justify-between items-center">
                        <div>
                          <div className="flex items-center space-x-3">
                            <span className="text-xl font-bold">Mesa {ticket.tableNumber}</span>
                            {ticket.priority === 'rush' && (
                              <span className="px-2 py-1 bg-red-500 text-xs rounded-full animate-pulse font-bold">
                                URGENTE
                              </span>
                            )}
                          </div>
                          <div className="text-sm opacity-80">
                            #{ticket.orderNumber} • {ticket.zone}
                          </div>
                        </div>

                        <div className="text-right">
                          <div className={cn(
                            'text-2xl font-bold',
                            elapsedMinutes > 45 ? 'text-red-400' :
                            elapsedMinutes > 30 ? 'text-yellow-400' : 'text-white'
                          )}>
                            {elapsedMinutes} min
                          </div>
                          <div className="text-xs opacity-80">tiempo</div>
                        </div>
                      </div>
                    </div>

                    {/* Ticket Items */}
                    <div className="p-4 space-y-3 max-h-64 overflow-y-auto">
                      {ticket.items.map((item) => (
                        <div
                          key={item.id}
                          className={cn(
                            'p-3 rounded-lg border',
                            item.status === 'ready'
                              ? 'bg-green-900/30 border-green-700'
                              : item.status === 'preparing'
                              ? 'bg-yellow-900/30 border-yellow-700'
                              : 'bg-gray-800/50 border-gray-700'
                          )}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <div className="font-bold flex items-center">
                                <span className="mr-2">{item.quantity}×</span>
                                <span>{item.productName}</span>
                              </div>

                              {item.specialInstructions && (
                                <div className="text-sm text-amber-400 italic mt-1">
                                  "{item.specialInstructions}"
                                </div>
                              )}

                              {item.modifications.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-2">
                                  {item.modifications.map((mod, idx) => (
                                    <span
                                      key={idx}
                                      className="px-2 py-1 bg-blue-900/50 text-blue-300 text-xs rounded"
                                    >
                                      {mod.optionName}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Item Controls */}
                          <div className="flex justify-between items-center mt-3">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => updateKitchenItemStatus(ticket.id, item.id, 'preparing')}
                                disabled={item.status !== 'ordered'}
                                className={cn(
                                  'px-3 py-1 rounded text-sm transition-colors',
                                  item.status === 'preparing'
                                    ? 'bg-yellow-600 text-white'
                                    : item.status === 'ordered'
                                    ? 'bg-gray-700 hover:bg-gray-600 text-white'
                                    : 'bg-gray-800 text-gray-500 cursor-not-allowed'
                                )}
                              >
                                <Play className="w-3 h-3 inline mr-1" />
                                Iniciar
                              </button>

                              <button
                                onClick={() => updateKitchenItemStatus(ticket.id, item.id, 'ready')}
                                disabled={item.status === 'ready'}
                                className={cn(
                                  'px-3 py-1 rounded text-sm transition-colors',
                                  item.status === 'ready'
                                    ? 'bg-green-600 text-white'
                                    : 'bg-gray-700 hover:bg-green-600 text-white'
                                )}
                              >
                                <Check className="w-3 h-3 inline mr-1" />
                                Listo
                              </button>
                            </div>

                            <span className={cn(
                              'text-xs px-2 py-1 rounded-full',
                              item.status === 'ready' ? 'bg-green-500' :
                              item.status === 'preparing' ? 'bg-yellow-500' :
                              'bg-gray-500'
                            )}>
                              {item.status === 'ready' ? 'Listo' :
                               item.status === 'preparing' ? 'Preparando' : 'Pendiente'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Ticket Footer */}
                    <div className="p-4 border-t border-gray-700 bg-gray-900/50">
                      <div className="flex justify-between">
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-gray-600 text-gray-300 hover:bg-gray-700"
                        >
                          <Printer className="w-4 h-4 mr-2" />
                          Reimprimir
                        </Button>

                        {ticket.status === 'pending' && (
                          <Button
                            onClick={() => acknowledgeTicket(ticket.id)}
                            size="sm"
                            className="bg-blue-500 hover:bg-blue-600"
                          >
                            Recibido
                          </Button>
                        )}

                        {ticket.status === 'preparing' && allReady && (
                          <Button
                            onClick={() => markTicketReady(ticket.id)}
                            size="sm"
                            className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Completar
                          </Button>
                        )}

                        {ticket.status === 'preparing' && !allReady && (
                          <span className="text-sm text-gray-400 py-2">
                            {ticket.items.filter(i => i.status === 'ready').length} / {ticket.items.length} listos
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Ready Orders Banner */}
      {readyTickets.length > 0 && (
        <div className="bg-green-600 p-4 animate-pulse">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <CheckCircle className="w-6 h-6" />
              <span className="font-bold text-lg">
                {readyTickets.length} orden(es) lista(s) para servir
              </span>
            </div>
            <div className="flex space-x-2">
              {readyTickets.slice(0, 5).map((ticket) => (
                <span
                  key={ticket.id}
                  className="bg-white text-green-600 text-lg px-3 py-1 rounded-full font-bold"
                >
                  Mesa {ticket.tableNumber}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default KitchenDisplay;
