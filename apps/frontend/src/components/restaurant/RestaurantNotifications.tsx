'use client';

import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  CheckCircle,
  Bell,
  Users,
  AlertTriangle,
  Info,
  ChefHat,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Notification {
  id: string;
  type: 'order_ready' | 'new_order' | 'table_call' | 'kitchen_alert' | 'info';
  title: string;
  message: string;
  timestamp: Date;
}

interface RestaurantNotificationsProps {
  notifications: Notification[];
  onRemove: (id: string) => void;
}

function getNotificationIcon(type: string) {
  switch (type) {
    case 'order_ready':
      return <CheckCircle className="w-5 h-5 text-green-400" />;
    case 'new_order':
      return <Bell className="w-5 h-5 text-blue-400" />;
    case 'table_call':
      return <Users className="w-5 h-5 text-yellow-400" />;
    case 'kitchen_alert':
      return <AlertTriangle className="w-5 h-5 text-red-400" />;
    default:
      return <Info className="w-5 h-5 text-gray-400" />;
  }
}

function getNotificationColor(type: string) {
  switch (type) {
    case 'order_ready':
      return 'border-l-green-500 bg-green-500/10';
    case 'new_order':
      return 'border-l-blue-500 bg-blue-500/10';
    case 'table_call':
      return 'border-l-yellow-500 bg-yellow-500/10';
    case 'kitchen_alert':
      return 'border-l-red-500 bg-red-500/10';
    default:
      return 'border-l-gray-500 bg-gray-500/10';
  }
}

export function RestaurantNotifications({
  notifications,
  onRemove,
}: RestaurantNotificationsProps) {
  return (
    <div className="fixed top-20 right-6 z-50 space-y-3 pointer-events-none">
      <AnimatePresence>
        {notifications.map((notification) => (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, x: 100, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.9 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={cn(
              'pointer-events-auto bg-gray-800 border-l-4 rounded-r-lg shadow-xl p-4 w-80',
              getNotificationColor(notification.type)
            )}
          >
            <div className="flex items-start space-x-3">
              <div className="mt-0.5 flex-shrink-0">
                {getNotificationIcon(notification.type)}
              </div>

              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-white text-sm">{notification.title}</h4>
                <p className="text-sm text-gray-400 mt-0.5">{notification.message}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {notification.timestamp.toLocaleTimeString('es-MX', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>

              <button
                onClick={() => onRemove(notification.id)}
                className="flex-shrink-0 text-gray-500 hover:text-gray-300 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Empty state for development/testing */}
      {notifications.length === 0 && process.env.NODE_ENV === 'development' && (
        <div className="pointer-events-none opacity-0">
          {/* Hidden placeholder to maintain layout */}
        </div>
      )}
    </div>
  );
}

export default RestaurantNotifications;
