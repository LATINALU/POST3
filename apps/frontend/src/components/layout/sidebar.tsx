'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  Receipt,
  BarChart3,
  Settings,
  LogOut,
  Store,
  ChevronLeft,
  ChevronRight,
  ChefHat,
  Building2,
  UserCircle,
  Shield,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMultiAuthStore } from '@/store/multi-auth-store';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';

const menuItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/pos', label: 'Terminal de Venta', icon: ShoppingCart },
  { href: '/inventory', label: 'Inventario', icon: Package },
  { href: '/tickets', label: 'Tickets', icon: Receipt },
  { href: '/customers', label: 'Clientes', icon: Users },
  { href: '/reports', label: 'Reportes', icon: BarChart3 },
  { href: '/settings', label: 'Configuracion', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { tenantAuth, masterAuth, switchUser, switchToMasterDashboard, fullLogout } = useMultiAuthStore();
  const [collapsed, setCollapsed] = useState(false);

  const isRestaurant = tenantAuth.tenant?.businessType === 'restaurant';

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 80 : 280 }}
      className="h-screen bg-card border-r flex flex-col shadow-sm"
    >
      <div className="p-4 flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
          <Store className="h-5 w-5 text-white" />
        </div>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <h1 className="font-bold text-lg bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              NovaPoint
            </h1>
            <p className="text-xs text-muted-foreground">Sistema POS</p>
          </motion.div>
        )}
      </div>

      <Separator />

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {isRestaurant && (
          <Link href="/restaurant">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors mb-2',
                pathname.startsWith('/restaurant')
                  ? 'bg-orange-500 text-white'
                  : 'bg-orange-500/10 text-orange-600 hover:bg-orange-500/20'
              )}
            >
              <ChefHat className="h-5 w-5 flex-shrink-0" />
              {!collapsed && (
                <span className="font-medium text-sm">🍽️ Modo Restaurante</span>
              )}
            </motion.div>
          </Link>
        )}
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                )}
              >
                <item.icon className="h-5 w-5 flex-shrink-0" />
                {!collapsed && (
                  <span className="font-medium text-sm">{item.label}</span>
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      <Separator />

      {/* Tenant Info */}
      {!collapsed && tenantAuth.tenant && (
        <div className="px-3 py-2">
          <div className="p-2 rounded-lg bg-muted/50 flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-lg">
              {tenantAuth.tenant.logo || tenantAuth.tenant.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">{tenantAuth.tenant.name}</p>
              <p className="text-[10px] text-muted-foreground capitalize">
                {tenantAuth.tenant.businessType}
              </p>
            </div>
          </div>
        </div>
      )}

      <Separator />

      <div className="p-3 space-y-2">
        {/* Current User */}
        <div className={cn('flex items-center gap-3 p-2 rounded-lg bg-muted/30', collapsed && 'justify-center')}>
          <Avatar className="h-9 w-9">
            <AvatarFallback className="bg-primary/10 text-primary text-sm font-bold">
              {tenantAuth.user?.fullName?.split(' ').map(n => n[0]).join('').slice(0, 2) || 'U'}
            </AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{tenantAuth.user?.fullName}</p>
              <p className="text-xs text-muted-foreground capitalize">{tenantAuth.user?.defaultRole}</p>
            </div>
          )}
        </div>

        {/* Switch User Button */}
        <Button
          variant="outline"
          size="sm"
          className={cn('w-full', collapsed ? 'px-2' : 'justify-start')}
          onClick={() => {
            switchUser();
            router.push(`/select-user?tenantId=${tenantAuth.tenant?.id}`);
          }}
        >
          <UserCircle className="h-4 w-4" />
          {!collapsed && <span className="ml-2">Cambiar Usuario</span>}
        </Button>

        {/* Switch Tenant Button (Admin only) */}
        {masterAuth.isAuthenticated && (
          <Button
            variant="outline"
            size="sm"
            className={cn('w-full', collapsed ? 'px-2' : 'justify-start')}
            onClick={() => {
              switchToMasterDashboard();
              router.push('/select-tenant');
            }}
          >
            <Building2 className="h-4 w-4" />
            {!collapsed && <span className="ml-2">Cambiar Negocio</span>}
          </Button>
        )}

        {/* Master Admin Badge */}
        {!collapsed && masterAuth.isAuthenticated && (
          <div className="flex items-center gap-1 px-2 py-1 rounded bg-purple-500/10 text-purple-600 dark:text-purple-400">
            <Shield className="h-3 w-3" />
            <span className="text-[10px] font-medium">{masterAuth.user?.role}</span>
          </div>
        )}

        {/* Logout Button */}
        <Button
          variant="ghost"
          size="sm"
          className={cn('w-full text-red-500 hover:text-red-600 hover:bg-red-500/10', collapsed ? 'px-2' : 'justify-start')}
          onClick={() => {
            fullLogout();
            router.push('/master-login');
          }}
        >
          <LogOut className="h-4 w-4" />
          {!collapsed && <span className="ml-2">Cerrar Sesion</span>}
        </Button>
      </div>

      <Button
        variant="ghost"
        size="icon"
        className="absolute -right-3 top-6 h-6 w-6 rounded-full border bg-background shadow-sm"
        onClick={() => setCollapsed(!collapsed)}
      >
        {collapsed ? (
          <ChevronRight className="h-3 w-3" />
        ) : (
          <ChevronLeft className="h-3 w-3" />
        )}
      </Button>
    </motion.aside>
  );
}
