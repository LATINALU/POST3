'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Users,
  Clock,
  MapPin,
  Zap,
  Bell,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { formatCurrency } from '@/lib/utils';
import Link from 'next/link';

interface LiveSale {
  id: string;
  productName: string;
  amount: number;
  quantity: number;
  employee: string;
  location: string;
  time: string;
  paymentMethod: string;
}

interface RealtimeMetrics {
  todaySales: number;
  todayTransactions: number;
  avgTicket: number;
  activeCustomers: number;
  salesGoal: number;
  goalProgress: number;
  lastHourSales: number;
  lastHourChange: number;
}

const generateRandomSale = (): LiveSale => {
  const products = [
    'Coca-Cola 600ml', 'Sabritas Original', 'Pan Bimbo', 'Leche Lala 1L',
    'Doritos Nacho', 'Agua Ciel 1L', 'Galletas Marias', 'Atun Dolores',
    'Frijoles La Costena', 'Arroz Verde Valle', 'Aceite 1-2-3',
  ];
  const employees = ['Maria G.', 'Juan L.', 'Ana M.', 'Carlos H.'];
  const locations = ['Caja 1', 'Caja 2', 'Caja 3'];
  const paymentMethods = ['Efectivo', 'Tarjeta', 'Transferencia'];
  
  const quantity = Math.floor(Math.random() * 5) + 1;
  const unitPrice = Math.floor(Math.random() * 50) + 10;
  
  return {
    id: `sale_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    productName: products[Math.floor(Math.random() * products.length)],
    amount: quantity * unitPrice,
    quantity,
    employee: employees[Math.floor(Math.random() * employees.length)],
    location: locations[Math.floor(Math.random() * locations.length)],
    time: new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
  };
};

const initialMetrics: RealtimeMetrics = {
  todaySales: 45890,
  todayTransactions: 287,
  avgTicket: 159.93,
  activeCustomers: 12,
  salesGoal: 80000,
  goalProgress: 57.36,
  lastHourSales: 4520,
  lastHourChange: 12.5,
};

function LiveSaleCard({ sale, isNew }: { sale: LiveSale; isNew: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -50, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 50, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      className={`p-4 rounded-lg border transition-colors ${
        isNew ? 'bg-green-50 border-green-200' : 'bg-card border-border'
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {isNew && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-2 h-2 rounded-full bg-green-500"
            />
          )}
          <div>
            <p className="font-medium">{sale.productName}</p>
            <p className="text-xs text-muted-foreground">
              {sale.quantity} unidad{sale.quantity > 1 ? 'es' : ''} • {sale.paymentMethod}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-bold text-green-600">+{formatCurrency(sale.amount)}</p>
          <p className="text-xs text-muted-foreground">{sale.time}</p>
        </div>
      </div>
      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Users className="h-3 w-3" />
          {sale.employee}
        </span>
        <span className="flex items-center gap-1">
          <MapPin className="h-3 w-3" />
          {sale.location}
        </span>
      </div>
    </motion.div>
  );
}

function PulsingDot() {
  return (
    <span className="relative flex h-3 w-3">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
      <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500" />
    </span>
  );
}

export default function RealtimeDashboardPage() {
  const [metrics, setMetrics] = useState<RealtimeMetrics>(initialMetrics);
  const [liveSales, setLiveSales] = useState<LiveSale[]>([]);
  const [isConnected, setIsConnected] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [newSaleId, setNewSaleId] = useState<string | null>(null);

  const addNewSale = useCallback(() => {
    const newSale = generateRandomSale();
    
    setLiveSales(prev => [newSale, ...prev.slice(0, 19)]);
    setNewSaleId(newSale.id);
    
    setMetrics(prev => ({
      ...prev,
      todaySales: prev.todaySales + newSale.amount,
      todayTransactions: prev.todayTransactions + 1,
      avgTicket: (prev.todaySales + newSale.amount) / (prev.todayTransactions + 1),
      goalProgress: ((prev.todaySales + newSale.amount) / prev.salesGoal) * 100,
      lastHourSales: prev.lastHourSales + newSale.amount,
    }));

    setTimeout(() => setNewSaleId(null), 2000);
  }, []);

  useEffect(() => {
    // Simulate initial sales
    const initialSales = Array.from({ length: 5 }, () => generateRandomSale());
    setLiveSales(initialSales);

    // Simulate real-time updates
    const interval = setInterval(() => {
      if (Math.random() > 0.3) {
        addNewSale();
      }
    }, 3000 + Math.random() * 4000);

    return () => clearInterval(interval);
  }, [addNewSale]);

  const hourlyData = Array.from({ length: 12 }, (_, i) => ({
    hour: `${8 + i}:00`,
    sales: Math.floor(Math.random() * 5000) + 2000,
    isPeak: i >= 4 && i <= 6 || i >= 10,
  }));

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/reports">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-3">
              <Activity className="h-6 w-6" />
              Dashboard en Tiempo Real
              <PulsingDot />
            </h1>
            <p className="text-muted-foreground">Monitoreo de ventas en vivo</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge 
            variant={isConnected ? 'default' : 'destructive'}
            className="gap-1"
          >
            <Zap className="h-3 w-3" />
            {isConnected ? 'Conectado' : 'Desconectado'}
          </Badge>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setSoundEnabled(!soundEnabled)}
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div
          key={metrics.todaySales}
          initial={{ scale: 1 }}
          animate={{ scale: [1, 1.02, 1] }}
          transition={{ duration: 0.3 }}
        >
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Ventas Hoy</p>
                  <p className="text-2xl font-bold">{formatCurrency(metrics.todaySales)}</p>
                </div>
                <div className="p-2 rounded-lg bg-green-100">
                  <DollarSign className="h-5 w-5 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Transacciones</p>
                <p className="text-2xl font-bold">{metrics.todayTransactions}</p>
              </div>
              <div className="p-2 rounded-lg bg-blue-100">
                <ShoppingCart className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Ticket Promedio</p>
                <p className="text-2xl font-bold">{formatCurrency(metrics.avgTicket)}</p>
              </div>
              <div className="p-2 rounded-lg bg-purple-100">
                <TrendingUp className="h-5 w-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Ultima Hora</p>
                <p className="text-2xl font-bold">{formatCurrency(metrics.lastHourSales)}</p>
                <p className={`text-xs flex items-center gap-1 ${
                  metrics.lastHourChange >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {metrics.lastHourChange >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                  {Math.abs(metrics.lastHourChange)}% vs hora anterior
                </p>
              </div>
              <div className="p-2 rounded-lg bg-amber-100">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Goal Progress */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="font-medium">Meta del Dia</p>
              <p className="text-sm text-muted-foreground">
                {formatCurrency(metrics.todaySales)} de {formatCurrency(metrics.salesGoal)}
              </p>
            </div>
            <Badge variant={metrics.goalProgress >= 100 ? 'default' : 'secondary'}>
              {metrics.goalProgress.toFixed(1)}%
            </Badge>
          </div>
          <Progress 
            value={Math.min(metrics.goalProgress, 100)} 
            className="h-3"
          />
          <div className="flex justify-between mt-2 text-xs text-muted-foreground">
            <span>Faltan {formatCurrency(Math.max(0, metrics.salesGoal - metrics.todaySales))}</span>
            <span>Meta: {formatCurrency(metrics.salesGoal)}</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Live Sales Feed */}
        <Card className="lg:row-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-amber-500" />
                Ventas en Vivo
              </span>
              <Badge variant="outline">{liveSales.length} recientes</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
              <AnimatePresence mode="popLayout">
                {liveSales.map((sale) => (
                  <LiveSaleCard
                    key={sale.id}
                    sale={sale}
                    isNew={sale.id === newSaleId}
                  />
                ))}
              </AnimatePresence>
            </div>
          </CardContent>
        </Card>

        {/* Hourly Performance */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Rendimiento por Hora
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {hourlyData.map((hour, i) => {
                const maxSales = Math.max(...hourlyData.map(h => h.sales));
                const width = (hour.sales / maxSales) * 100;
                
                return (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground w-12">{hour.hour}</span>
                    <div className="flex-1 h-6 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${width}%` }}
                        transition={{ delay: i * 0.05 }}
                        className={`h-full rounded-full ${
                          hour.isPeak ? 'bg-green-500' : 'bg-primary'
                        }`}
                      />
                    </div>
                    <span className="text-xs font-medium w-16 text-right">
                      {formatCurrency(hour.sales)}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Active Stations */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Estaciones Activas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              {['Caja 1', 'Caja 2', 'Caja 3'].map((caja, i) => {
                const isActive = i < 2;
                const sales = isActive ? Math.floor(Math.random() * 15000) + 10000 : 0;
                const transactions = isActive ? Math.floor(Math.random() * 50) + 30 : 0;
                
                return (
                  <div
                    key={caja}
                    className={`p-4 rounded-lg border text-center ${
                      isActive 
                        ? 'bg-green-50 border-green-200' 
                        : 'bg-muted/50 border-muted'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2 mb-2">
                      {isActive && <PulsingDot />}
                      <span className="font-medium">{caja}</span>
                    </div>
                    {isActive ? (
                      <>
                        <p className="text-lg font-bold">{formatCurrency(sales)}</p>
                        <p className="text-xs text-muted-foreground">{transactions} ventas</p>
                      </>
                    ) : (
                      <p className="text-sm text-muted-foreground">Inactiva</p>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
