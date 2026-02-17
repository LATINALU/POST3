'use client';

import { useState, useEffect } from 'react';
import {
  Utensils,
  LayoutGrid,
  ChefHat,
  ClipboardList,
  Calendar,
  Settings,
  Bell,
  User,
  LogOut,
  Clock,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type RestaurantModule = 'floor' | 'kitchen' | 'orders' | 'reservations' | 'settings';

interface RestaurantHeaderProps {
  tenant: {
    id: string;
    name: string;
    businessType: string;
  };
  user: {
    id: string;
    fullName: string;
    role: string;
    avatar: string | null;
  };
  activeModule: RestaurantModule;
  onModuleChange: (module: RestaurantModule) => void;
  activeOrders: number;
  urgentOrders: number;
}

const modules: { id: RestaurantModule; name: string; icon: React.ReactNode; color: string }[] = [
  { id: 'floor', name: 'Piso', icon: <LayoutGrid className="w-5 h-5" />, color: 'bg-blue-500' },
  { id: 'kitchen', name: 'Cocina', icon: <ChefHat className="w-5 h-5" />, color: 'bg-red-500' },
  { id: 'orders', name: 'Órdenes', icon: <ClipboardList className="w-5 h-5" />, color: 'bg-green-500' },
  { id: 'reservations', name: 'Reservas', icon: <Calendar className="w-5 h-5" />, color: 'bg-purple-500' },
  { id: 'settings', name: 'Ajustes', icon: <Settings className="w-5 h-5" />, color: 'bg-gray-500' },
];

export function RestaurantHeader({
  tenant,
  user,
  activeModule,
  onModuleChange,
  activeOrders,
  urgentOrders,
}: RestaurantHeaderProps) {
  const [time, setTime] = useState(new Date());
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="bg-gray-800 border-b border-gray-700 px-6 py-3 h-16">
      <div className="flex items-center justify-between h-full">
        {/* Left Side: Logo and Name */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg">
              <Utensils className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">{tenant.name}</h1>
              <p className="text-xs text-gray-400">Modo Restaurante Pro</p>
            </div>
          </div>

          {/* Module Navigation */}
          <nav className="flex items-center space-x-1 ml-8">
            {modules.map((module) => (
              <button
                key={module.id}
                onClick={() => onModuleChange(module.id)}
                className={cn(
                  'flex items-center space-x-2 px-4 py-2 rounded-lg transition-all',
                  activeModule === module.id
                    ? `${module.color} text-white shadow-lg`
                    : 'text-gray-400 hover:text-white hover:bg-gray-700'
                )}
              >
                {module.icon}
                <span className="font-medium hidden lg:inline">{module.name}</span>

                {/* Badges for notifications */}
                {module.id === 'orders' && activeOrders > 0 && (
                  <span className="ml-1 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                    {activeOrders}
                  </span>
                )}

                {module.id === 'kitchen' && urgentOrders > 0 && (
                  <span className="ml-1 animate-pulse bg-yellow-500 text-black text-xs px-2 py-0.5 rounded-full font-bold">
                    {urgentOrders}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Right Side: Info and Controls */}
        <div className="flex items-center space-x-6">
          {/* Shift Info */}
          <div className="text-right hidden md:block">
            <p className="text-xs text-gray-400">Turno Actual</p>
            <div className="flex items-center justify-end">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
              <p className="text-sm font-medium text-white">08:00 - 16:00</p>
            </div>
          </div>

          {/* Current Time */}
          <div className="text-center px-4 py-1.5 bg-gray-700 rounded-lg">
            <p className="text-xl font-mono font-bold text-white">
              {time.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
            </p>
            <p className="text-xs text-gray-400">
              {time.toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' })}
            </p>
          </div>

          {/* Notifications */}
          <button className="p-2 hover:bg-gray-700 rounded-lg relative text-gray-300 hover:text-white">
            <Bell className="w-5 h-5" />
            {(activeOrders > 0 || urgentOrders > 0) && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
            )}
          </button>

          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-3 hover:bg-gray-700 rounded-lg p-2 transition-colors"
            >
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-white">{user.fullName}</p>
                <p className="text-xs text-gray-400">{user.role}</p>
              </div>

              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center">
                {user.avatar ? (
                  <img src={user.avatar} alt={user.fullName} className="w-full h-full rounded-full object-cover" />
                ) : (
                  <span className="font-bold text-white">{user.fullName.charAt(0)}</span>
                )}
              </div>
            </button>

            {/* Dropdown Menu */}
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-50">
                <div className="py-2">
                  <a
                    href="/profile"
                    className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white"
                  >
                    <User className="w-4 h-4 mr-3" />
                    Mi Perfil
                  </a>
                  <a
                    href="/shifts"
                    className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white"
                  >
                    <Clock className="w-4 h-4 mr-3" />
                    Mis Turnos
                  </a>
                  <hr className="my-2 border-gray-700" />
                  <button
                    className="flex items-center w-full px-4 py-2 text-sm text-red-400 hover:bg-gray-700 hover:text-red-300"
                  >
                    <LogOut className="w-4 h-4 mr-3" />
                    Cerrar Sesión
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default RestaurantHeader;
