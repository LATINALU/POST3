'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChefHat,
  Clock,
  Check,
  Bell,
  ArrowLeft,
  Flame,
  Timer,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useRestaurantStore } from '@/store/restaurant-store';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function KitchenPage() {
  const {
    getPendingItems,
    getPreparingItems,
    updateItemStatus,
    menuItems,
  } = useRestaurantStore();

  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const pendingItems = getPendingItems();
  const preparingItems = getPreparingItems();

  const handleStartPreparing = (orderId: string, itemId: string, itemName: string) => {
    updateItemStatus(orderId, itemId, 'preparing');
    toast.success(`Preparando: ${itemName}`);
  };

  const handleMarkReady = (orderId: string, itemId: string, itemName: string) => {
    updateItemStatus(orderId, itemId, 'ready');
    toast.success(`¡${itemName} listo!`, { icon: '🔔' });
  };

  const getTimeSince = (date: Date) => {
    const now = currentTime.getTime();
    const then = new Date(date).getTime();
    const diff = Math.floor((now - then) / 1000);
    
    if (diff < 60) return `${diff}s`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    return `${Math.floor(diff / 3600)}h`;
  };

  const getMenuItem = (menuItemId: string) => {
    return menuItems.find((m) => m.id === menuItemId);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b p-4 flex items-center justify-between bg-gradient-to-r from-orange-500/10 to-red-500/10 sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <Link href="/restaurant">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-orange-500/20">
              <ChefHat className="h-6 w-6 text-orange-500" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Vista de Cocina</h1>
              <p className="text-sm text-muted-foreground">
                {currentTime.toLocaleTimeString()}
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-yellow-500/20 text-yellow-600">
            <Clock className="h-4 w-4" />
            <span className="font-medium">{pendingItems.length} pendientes</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-500/20 text-orange-600">
            <Flame className="h-4 w-4" />
            <span className="font-medium">{preparingItems.length} preparando</span>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pending Orders */}
          <div>
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-yellow-500" />
              Pendientes
            </h2>
            <div className="space-y-3">
              <AnimatePresence>
                {pendingItems.length === 0 ? (
                  <Card className="border-dashed">
                    <CardContent className="py-12 text-center text-muted-foreground">
                      <ChefHat className="h-12 w-12 mx-auto mb-3 opacity-20" />
                      <p>No hay órdenes pendientes</p>
                    </CardContent>
                  </Card>
                ) : (
                  pendingItems.map(({ order, item }) => {
                    const menuItem = getMenuItem(item.menuItemId);
                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -100 }}
                        layout
                      >
                        <Card className="border-yellow-500/50 bg-yellow-500/5">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <Badge className="bg-primary">
                                    Mesa {order.tableNumber}
                                  </Badge>
                                  <Badge variant="outline" className="gap-1">
                                    <Timer className="h-3 w-3" />
                                    {getTimeSince(item.createdAt)}
                                  </Badge>
                                </div>
                                <div className="flex items-center gap-3">
                                  <span className="text-2xl font-bold text-primary">
                                    x{item.quantity}
                                  </span>
                                  <div>
                                    <p className="text-lg font-semibold">{item.name}</p>
                                    {menuItem?.preparationTime && (
                                      <p className="text-xs text-muted-foreground">
                                        ~{menuItem.preparationTime} min
                                      </p>
                                    )}
                                  </div>
                                </div>
                                {item.notes && (
                                  <p className="mt-2 text-sm text-orange-600 bg-orange-100 dark:bg-orange-900/30 px-2 py-1 rounded">
                                    📝 {item.notes}
                                  </p>
                                )}
                              </div>
                              <Button
                                size="lg"
                                className="gap-2"
                                onClick={() =>
                                  handleStartPreparing(order.id, item.id, item.name)
                                }
                              >
                                <Flame className="h-5 w-5" />
                                Preparar
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Preparing */}
          <div>
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Flame className="h-5 w-5 text-orange-500" />
              En Preparación
            </h2>
            <div className="space-y-3">
              <AnimatePresence>
                {preparingItems.length === 0 ? (
                  <Card className="border-dashed">
                    <CardContent className="py-12 text-center text-muted-foreground">
                      <Flame className="h-12 w-12 mx-auto mb-3 opacity-20" />
                      <p>Nada en preparación</p>
                    </CardContent>
                  </Card>
                ) : (
                  preparingItems.map(({ order, item }) => {
                    const menuItem = getMenuItem(item.menuItemId);
                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 100 }}
                        layout
                      >
                        <Card className="border-orange-500/50 bg-orange-500/5">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <Badge className="bg-primary">
                                    Mesa {order.tableNumber}
                                  </Badge>
                                  <Badge
                                    variant="secondary"
                                    className="gap-1 animate-pulse"
                                  >
                                    <Flame className="h-3 w-3" />
                                    Preparando
                                  </Badge>
                                  <Badge variant="outline" className="gap-1">
                                    <Timer className="h-3 w-3" />
                                    {getTimeSince(item.createdAt)}
                                  </Badge>
                                </div>
                                <div className="flex items-center gap-3">
                                  <span className="text-2xl font-bold text-primary">
                                    x{item.quantity}
                                  </span>
                                  <div>
                                    <p className="text-lg font-semibold">{item.name}</p>
                                    {menuItem?.preparationTime && (
                                      <p className="text-xs text-muted-foreground">
                                        ~{menuItem.preparationTime} min
                                      </p>
                                    )}
                                  </div>
                                </div>
                                {item.notes && (
                                  <p className="mt-2 text-sm text-orange-600 bg-orange-100 dark:bg-orange-900/30 px-2 py-1 rounded">
                                    📝 {item.notes}
                                  </p>
                                )}
                              </div>
                              <Button
                                size="lg"
                                className="gap-2 bg-green-600 hover:bg-green-700"
                                onClick={() =>
                                  handleMarkReady(order.id, item.id, item.name)
                                }
                              >
                                <Check className="h-5 w-5" />
                                ¡Listo!
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
