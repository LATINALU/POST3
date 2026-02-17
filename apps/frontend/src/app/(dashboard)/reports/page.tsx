'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Receipt,
  Users,
  Package,
  Calendar,
  Filter,
  Download,
  Save,
  RefreshCw,
  ChevronDown,
  Lightbulb,
  AlertTriangle,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  PieChart,
  LineChart,
  AreaChart,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useReportsStore, ChartType } from '@/store/reports-store';
import { formatCurrency } from '@/lib/utils';
import Link from 'next/link';

const chartTypeIcons: Record<ChartType, React.ReactNode> = {
  line: <LineChart className="h-4 w-4" />,
  bar: <BarChart3 className="h-4 w-4" />,
  pie: <PieChart className="h-4 w-4" />,
  area: <AreaChart className="h-4 w-4" />,
  scatter: <BarChart3 className="h-4 w-4" />,
  radar: <PieChart className="h-4 w-4" />,
  heatmap: <BarChart3 className="h-4 w-4" />,
};

function MetricCard({ 
  title, 
  value, 
  change, 
  icon, 
  trend 
}: { 
  title: string; 
  value: string; 
  change: number; 
  icon: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
}) {
  const isPositive = change >= 0;
  const actualTrend = trend || (isPositive ? 'up' : 'down');
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative"
    >
      <Card className="overflow-hidden">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">{title}</p>
              <p className="text-2xl font-bold">{value}</p>
              <div className={`flex items-center gap-1 text-sm ${
                actualTrend === 'up' ? 'text-green-600' : 
                actualTrend === 'down' ? 'text-red-600' : 
                'text-muted-foreground'
              }`}>
                {actualTrend === 'up' ? (
                  <ArrowUpRight className="h-4 w-4" />
                ) : actualTrend === 'down' ? (
                  <ArrowDownRight className="h-4 w-4" />
                ) : null}
                <span>{Math.abs(change)}% vs periodo anterior</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-primary/10 text-primary">
              {icon}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function SimpleBarChart({ data, maxValue }: { data: { label: string; value: number }[]; maxValue: number }) {
  return (
    <div className="space-y-3">
      {data.slice(0, 8).map((item, index) => (
        <div key={index} className="space-y-1">
          <div className="flex items-center justify-between text-sm">
            <span className="truncate max-w-[200px]">{item.label}</span>
            <span className="font-medium">{formatCurrency(item.value)}</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(item.value / maxValue) * 100}%` }}
              transition={{ duration: 0.5, delay: index * 0.05 }}
              className="h-full bg-primary rounded-full"
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function SimpleLineChart({ data }: { data: { label: string; value: number }[] }) {
  const maxValue = Math.max(...data.map(d => d.value));
  const minValue = Math.min(...data.map(d => d.value));
  const range = maxValue - minValue || 1;
  
  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * 100;
    const y = 100 - ((d.value - minValue) / range) * 80 - 10;
    return `${x},${y}`;
  }).join(' ');
  
  return (
    <div className="h-64 relative">
      <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="none">
        <defs>
          <linearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.3" />
            <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
          </linearGradient>
        </defs>
        <motion.polyline
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1 }}
          points={points}
          fill="none"
          stroke="hsl(var(--primary))"
          strokeWidth="0.5"
          vectorEffect="non-scaling-stroke"
        />
        <polygon
          points={`0,100 ${points} 100,100`}
          fill="url(#lineGradient)"
        />
      </svg>
      <div className="absolute bottom-0 left-0 right-0 flex justify-between text-xs text-muted-foreground px-2">
        {data.filter((_, i) => i % Math.ceil(data.length / 5) === 0).map((d, i) => (
          <span key={i}>{d.label.slice(5)}</span>
        ))}
      </div>
    </div>
  );
}

function SimplePieChart({ data }: { data: { name: string; value: number; color: string }[] }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  let currentAngle = 0;
  
  const slices = data.map((d, i) => {
    const percentage = d.value / total;
    const startAngle = currentAngle;
    const endAngle = currentAngle + percentage * 360;
    currentAngle = endAngle;
    
    const startRad = (startAngle - 90) * (Math.PI / 180);
    const endRad = (endAngle - 90) * (Math.PI / 180);
    
    const x1 = 50 + 40 * Math.cos(startRad);
    const y1 = 50 + 40 * Math.sin(startRad);
    const x2 = 50 + 40 * Math.cos(endRad);
    const y2 = 50 + 40 * Math.sin(endRad);
    
    const largeArc = percentage > 0.5 ? 1 : 0;
    
    return {
      ...d,
      path: `M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`,
      percentage: (percentage * 100).toFixed(1),
    };
  });
  
  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
  
  return (
    <div className="flex items-center gap-6">
      <svg viewBox="0 0 100 100" className="w-48 h-48">
        {slices.map((slice, i) => (
          <motion.path
            key={i}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            d={slice.path}
            fill={colors[i % colors.length]}
            className="hover:opacity-80 transition-opacity cursor-pointer"
          />
        ))}
        <circle cx="50" cy="50" r="20" fill="hsl(var(--background))" />
      </svg>
      <div className="space-y-2">
        {slices.map((slice, i) => (
          <div key={i} className="flex items-center gap-2 text-sm">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: colors[i % colors.length] }}
            />
            <span className="truncate max-w-[120px]">{slice.name}</span>
            <span className="text-muted-foreground">{slice.percentage}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ReportsPage() {
  const {
    activeReport,
    setActiveReport,
    dateRange,
    chartType,
    setChartType,
    isLoading,
    summary,
    chartData,
    insights,
    alerts,
    topProducts,
    categoryPerformance,
    employeePerformance,
    hourlyTrend,
    reportTemplates,
    refreshData,
    markAlertAsRead,
  } = useReportsStore();

  const [dateRangeLabel, setDateRangeLabel] = useState('30d');

  const activeTemplate = reportTemplates.find(t => t.id === activeReport);
  const unreadAlerts = alerts.filter(a => !a.isRead);

  const handleExport = (format: string) => {
    console.log(`Exporting as ${format}...`);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="h-6 w-6" />
            NovaPoint Analytics
          </h1>
          <p className="text-muted-foreground">Reportes y analisis en tiempo real</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          {/* Report Selector */}
          <Select value={activeReport} onValueChange={setActiveReport}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Seleccionar reporte" />
            </SelectTrigger>
            <SelectContent>
              {reportTemplates.map((template) => (
                <SelectItem key={template.id} value={template.id}>
                  <span className="flex items-center gap-2">
                    <span>{template.icon}</span>
                    <span>{template.name}</span>
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Date Range */}
          <Select value={dateRangeLabel} onValueChange={setDateRangeLabel}>
            <SelectTrigger className="w-[140px]">
              <Calendar className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Ultimos 7 dias</SelectItem>
              <SelectItem value="30d">Ultimos 30 dias</SelectItem>
              <SelectItem value="90d">Ultimos 90 dias</SelectItem>
              <SelectItem value="year">Este año</SelectItem>
              <SelectItem value="custom">Personalizado</SelectItem>
            </SelectContent>
          </Select>

          {/* Chart Type */}
          <Select value={chartType} onValueChange={(v) => setChartType(v as ChartType)}>
            <SelectTrigger className="w-[130px]">
              {chartTypeIcons[chartType]}
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="line">Linea</SelectItem>
              <SelectItem value="bar">Barras</SelectItem>
              <SelectItem value="area">Area</SelectItem>
              <SelectItem value="pie">Pastel</SelectItem>
            </SelectContent>
          </Select>

          {/* Actions */}
          <Button variant="outline" size="icon" onClick={() => refreshData()}>
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Download className="h-4 w-4" />
                Exportar
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => handleExport('excel')}>
                Excel (.xlsx)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('pdf')}>
                PDF
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('csv')}>
                CSV
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Link href="/reports/builder">
            <Button className="gap-2">
              <BarChart3 className="h-4 w-4" />
              Constructor
            </Button>
          </Link>
        </div>
      </div>

      {/* Alerts Banner */}
      {unreadAlerts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              <div>
                <p className="font-medium text-amber-700">{unreadAlerts.length} alertas activas</p>
                <p className="text-sm text-amber-600">{unreadAlerts[0]?.message}</p>
              </div>
            </div>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => unreadAlerts.forEach(a => markAlertAsRead(a.id))}
            >
              Ver todas
            </Button>
          </div>
        </motion.div>
      )}

      {/* Key Metrics */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Ventas Totales"
            value={formatCurrency(summary.totalSales)}
            change={summary.salesGrowth}
            icon={<DollarSign className="h-6 w-6" />}
          />
          <MetricCard
            title="Transacciones"
            value={summary.transactionCount.toLocaleString()}
            change={summary.transactionGrowth}
            icon={<ShoppingCart className="h-6 w-6" />}
          />
          <MetricCard
            title="Ticket Promedio"
            value={formatCurrency(summary.avgTicket)}
            change={summary.avgTicketGrowth}
            icon={<Receipt className="h-6 w-6" />}
          />
          <MetricCard
            title="Margen de Ganancia"
            value={`${summary.profitMargin.toFixed(1)}%`}
            change={summary.marginGrowth}
            icon={<TrendingUp className="h-6 w-6" />}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                {activeTemplate?.icon} {activeTemplate?.name || 'Tendencia de Ventas'}
              </CardTitle>
              <Badge variant="outline">
                <Clock className="h-3 w-3 mr-1" />
                Actualizado hace 5 min
              </Badge>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="h-64 flex items-center justify-center">
                  <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : chartType === 'line' || chartType === 'area' ? (
                <SimpleLineChart data={chartData} />
              ) : chartType === 'bar' ? (
                <SimpleBarChart 
                  data={chartData.map(d => ({ label: d.label, value: d.value }))}
                  maxValue={Math.max(...chartData.map(d => d.value))}
                />
              ) : chartType === 'pie' ? (
                <SimplePieChart 
                  data={categoryPerformance.slice(0, 5).map((c, i) => ({
                    name: c.name,
                    value: c.revenue,
                    color: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'][i],
                  }))}
                />
              ) : (
                <SimpleLineChart data={chartData} />
              )}
            </CardContent>
          </Card>
        </div>

        {/* Side Panel - Insights */}
        <div className="space-y-6">
          {/* Insights */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Lightbulb className="h-5 w-5 text-amber-500" />
                Insights Detectados
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {insights.map((insight) => (
                <motion.div
                  key={insight.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`p-3 rounded-lg border ${
                    insight.type === 'success' ? 'bg-green-50 border-green-200' :
                    insight.type === 'warning' ? 'bg-amber-50 border-amber-200' :
                    'bg-blue-50 border-blue-200'
                  }`}
                >
                  <p className="text-sm">{insight.message}</p>
                  {insight.action && (
                    <Button variant="link" size="sm" className="h-auto p-0 mt-1">
                      {insight.action} →
                    </Button>
                  )}
                </motion.div>
              ))}
            </CardContent>
          </Card>

          {/* Hourly Trend */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Clock className="h-5 w-5" />
                Ventas por Hora
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {hourlyTrend.slice(0, 6).map((hour, index) => {
                  const maxSales = Math.max(...hourlyTrend.map(h => h.sales));
                  const percentage = (hour.sales / maxSales) * 100;
                  
                  return (
                    <div key={index} className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground w-12">{hour.label}</span>
                      <div className="flex-1 h-4 bg-muted rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${percentage}%` }}
                          transition={{ delay: index * 0.05 }}
                          className={`h-full rounded-full ${
                            percentage > 80 ? 'bg-green-500' :
                            percentage > 50 ? 'bg-blue-500' :
                            'bg-gray-400'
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
        </div>
      </div>

      {/* Secondary Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Productos Mas Vendidos
            </CardTitle>
            <Link href="/reports/products">
              <Button variant="ghost" size="sm">Ver todos</Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topProducts.slice(0, 5).map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center gap-4"
                >
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{product.name}</p>
                    <p className="text-xs text-muted-foreground">{product.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatCurrency(product.revenue)}</p>
                    <p className="text-xs text-muted-foreground">{product.quantitySold} unidades</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Category Performance */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5" />
              Rendimiento por Categoria
            </CardTitle>
            <Link href="/reports/categories">
              <Button variant="ghost" size="sm">Ver todas</Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {categoryPerformance.slice(0, 5).map((category, index) => (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{category.name}</span>
                      <Badge variant="outline" className="text-xs">
                        {category.productCount} productos
                      </Badge>
                    </div>
                    <span className="font-medium">{formatCurrency(category.revenue)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Progress 
                      value={category.marginPercentage} 
                      className="flex-1 h-2"
                    />
                    <span className="text-xs text-muted-foreground w-12">
                      {category.marginPercentage}%
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Employee Performance */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Desempeno de Empleados
            </CardTitle>
            <Link href="/reports/employees">
              <Button variant="ghost" size="sm">Ver todos</Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-3 font-medium">Empleado</th>
                    <th className="pb-3 font-medium text-right">Ventas</th>
                    <th className="pb-3 font-medium text-right">Transacciones</th>
                    <th className="pb-3 font-medium text-right">Ticket Prom.</th>
                    <th className="pb-3 font-medium text-right">Ventas/Hora</th>
                    <th className="pb-3 font-medium text-right">Progreso</th>
                  </tr>
                </thead>
                <tbody>
                  {employeePerformance.map((employee, index) => {
                    const maxSales = Math.max(...employeePerformance.map(e => e.salesAmount));
                    const progress = (employee.salesAmount / maxSales) * 100;
                    
                    return (
                      <motion.tr
                        key={employee.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: index * 0.05 }}
                        className="border-b last:border-0"
                      >
                        <td className="py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium text-sm">
                              {employee.name.split(' ').map(n => n[0]).join('')}
                            </div>
                            <span className="font-medium">{employee.name}</span>
                          </div>
                        </td>
                        <td className="py-3 text-right font-medium">
                          {formatCurrency(employee.salesAmount)}
                        </td>
                        <td className="py-3 text-right">
                          {employee.transactionCount}
                        </td>
                        <td className="py-3 text-right">
                          {formatCurrency(employee.avgTicket)}
                        </td>
                        <td className="py-3 text-right">
                          {formatCurrency(employee.salesPerHour)}
                        </td>
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <Progress value={progress} className="w-20 h-2" />
                            <span className="text-xs text-muted-foreground">
                              {progress.toFixed(0)}%
                            </span>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
