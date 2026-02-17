'use client';

import { useState, useEffect } from 'react';
import { RestaurantHeader } from '@/components/restaurant/RestaurantHeader';
import { RestaurantSidebar } from '@/components/restaurant/RestaurantSidebar';
import { FloorManager } from '@/components/restaurant/FloorManager';
import { KitchenDisplay } from '@/components/restaurant/KitchenDisplay';
import { OrderManager } from '@/components/restaurant/OrderManager';
import { ReservationManager } from '@/components/restaurant/ReservationManager';
import { RestaurantSettings } from '@/components/restaurant/RestaurantSettings';
import { QuickActionPanel } from '@/components/restaurant/QuickActionPanel';
import { RestaurantNotifications } from '@/components/restaurant/RestaurantNotifications';
import { useRestaurantStore, RestaurantTable } from '@/store/restaurant-store';

export type RestaurantModule = 'floor' | 'kitchen' | 'orders' | 'reservations' | 'settings';

export default function RestaurantProApp() {
  const {
    tables,
    orders,
    kitchenTickets,
    reservations,
    getActiveOrders,
    getPendingKitchenItems,
  } = useRestaurantStore();

  const [activeModule, setActiveModule] = useState<RestaurantModule>('floor');
  const [selectedTable, setSelectedTable] = useState<RestaurantTable | null>(null);
  const [quickActionsOpen, setQuickActionsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Array<{
    id: string;
    type: string;
    title: string;
    message: string;
    timestamp: Date;
  }>>([]);

  // Simulated WebSocket connection for real-time updates
  useEffect(() => {
    // In production, this would be a real WebSocket connection
    const interval = setInterval(() => {
      // Simulate checking for updates
      const pendingItems = getPendingKitchenItems();
      if (pendingItems.length > 5) {
        addNotification({
          type: 'kitchen_alert',
          title: 'Alerta de Cocina',
          message: `${pendingItems.length} items pendientes en cocina`,
        });
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [getPendingKitchenItems]);

  const addNotification = (notification: { type: string; title: string; message: string }) => {
    const newNotification = {
      id: Date.now().toString(),
      ...notification,
      timestamp: new Date(),
    };

    setNotifications(prev => [newNotification, ...prev.slice(0, 4)]);

    // Auto-remove after 5 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== newNotification.id));
    }, 5000);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleTableSelect = (table: RestaurantTable | null) => {
    setSelectedTable(table);
  };

  // Demo tenant and user data
  const tenant = {
    id: '1',
    name: 'La Casa del Sabor',
    businessType: 'restaurant',
  };

  const user = {
    id: '1',
    fullName: 'Carlos García',
    role: 'Mesero',
    avatar: null,
  };

  // Stats for header
  const activeOrders = getActiveOrders().length;
  const urgentOrders = kitchenTickets.filter(t => t.priority === 'rush' && t.status !== 'ready').length;

  return (
    <div className="h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white overflow-hidden">
      {/* Restaurant Header */}
      <RestaurantHeader
        tenant={tenant}
        user={user}
        activeModule={activeModule}
        onModuleChange={setActiveModule}
        activeOrders={activeOrders}
        urgentOrders={urgentOrders}
      />

      {/* Main Content */}
      <div className="flex h-[calc(100vh-64px)]">
        {/* Sidebar */}
        <RestaurantSidebar
          tables={tables}
          orders={orders}
          selectedTable={selectedTable}
          onTableSelect={handleTableSelect}
          activeModule={activeModule}
        />

        {/* Main Work Area */}
        <main className="flex-1 overflow-hidden">
          {activeModule === 'floor' && (
            <FloorManager
              selectedTable={selectedTable}
              onTableSelect={handleTableSelect}
            />
          )}

          {activeModule === 'kitchen' && (
            <KitchenDisplay />
          )}

          {activeModule === 'orders' && (
            <OrderManager />
          )}

          {activeModule === 'reservations' && (
            <ReservationManager />
          )}

          {activeModule === 'settings' && (
            <RestaurantSettings />
          )}
        </main>
      </div>

      {/* Quick Action Panel */}
      <QuickActionPanel
        isOpen={quickActionsOpen}
        onToggle={() => setQuickActionsOpen(!quickActionsOpen)}
        onClose={() => setQuickActionsOpen(false)}
        selectedTable={selectedTable}
      />

      {/* Real-time Notifications */}
      <RestaurantNotifications
        notifications={notifications}
        onRemove={removeNotification}
      />
    </div>
  );
}
