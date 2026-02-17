'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  FolderOpen,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Package,
  Percent,
  Download,
  BarChart3,
  PieChart,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useReportsStore } from '@/store/reports-store';
import { formatCurrency } from '@/lib/utils';
import Link from 'next/link';

export default function CategoriesReportPage() {
  const { categoryPerformance } = useReportsStore();
  const [viewMode, setViewMode] = useState<'cards' | 'chart'>('cards');

  const totalRevenue = categoryPerformance.reduce((sum, c) => sum + c.revenue, 0);
  const totalProfit = categoryPerformance.reduce((sum, c) => sum + c.profit, 0);
  const totalProducts = categoryPerformance.reduce((sum, c) => sum + c.productCount, 0);
  const avgMargin = totalProfit / totalRevenue * 100;

  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

  // Calculate pie chart data
  const pieData = categoryPerformance.map((cat, i) => ({
    ...cat,
    percentage: (cat.revenue / totalRevenue) * 100,
    color: colors[i % colors.length],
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
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <FolderOpen className="h-6 w-6" />
              Analisis por Categoria
            </h1>
            <p className="text-muted-foreground">Rendimiento detallado de cada categoria</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex border rounded-lg">
            <Button
              variant={viewMode === 'cards' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('cards')}
            >
              <BarChart3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'chart' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('chart')}
            >
              <PieChart className="h-4 w-4" />
            </Button>
          </div>
          <Button variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100">
                <FolderOpen className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Categorias</p>
                <p className="text-2xl font-bold">{categoryPerformance.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100">
                <DollarSign className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Ingresos Totales</p>
                <p className="text-2xl font-bold">{formatCurrency(totalRevenue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-100">
                <Package className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Productos</p>
                <p className="text-2xl font-bold">{totalProducts}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-100">
                <Percent className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Margen Promedio</p>
                <p className="text-2xl font-bold">{avgMargin.toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {viewMode === 'chart' ? (
        /* Pie Chart View */
        <Card>
          <CardHeader>
            <CardTitle>Distribucion de Ingresos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col lg:flex-row items-center gap-8">
              {/* Pie Chart */}
              <div className="relative">
                <svg viewBox="0 0 100 100" className="w-64 h-64">
                  {pieData.map((cat, i) => {
                    let startAngle = pieData.slice(0, i).reduce((sum, c) => sum + c.percentage, 0) * 3.6;
                    const angle = cat.percentage * 3.6;
                    const startRad = (startAngle - 90) * (Math.PI / 180);
                    const endRad = (startAngle + angle - 90) * (Math.PI / 180);
                    const x1 = 50 + 40 * Math.cos(startRad);
                    const y1 = 50 + 40 * Math.sin(startRad);
                    const x2 = 50 + 40 * Math.cos(endRad);
                    const y2 = 50 + 40 * Math.sin(endRad);
                    const largeArc = angle > 180 ? 1 : 0;
                    
                    return (
                      <motion.path
                        key={cat.id}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                        d={`M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`}
                        fill={cat.color}
                        className="hover:opacity-80 transition-opacity cursor-pointer"
                      />
                    );
                  })}
                  <circle cx="50" cy="50" r="25" fill="hsl(var(--background))" />
                  <text x="50" y="48" textAnchor="middle" className="text-xs font-bold fill-current">
                    {formatCurrency(totalRevenue)}
                  </text>
                  <text x="50" y="56" textAnchor="middle" className="text-[8px] fill-muted-foreground">
                    Total
                  </text>
                </svg>
              </div>

              {/* Legend */}
              <div className="flex-1 space-y-3">
                {pieData.map((cat, i) => (
                  <motion.div
                    key={cat.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div 
                      className="w-4 h-4 rounded-full flex-shrink-0" 
                      style={{ backgroundColor: cat.color }}
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{cat.name}</span>
                        <span className="font-bold">{cat.percentage.toFixed(1)}%</span>
                      </div>
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>{cat.productCount} productos</span>
                        <span>{formatCurrency(cat.revenue)}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        /* Cards View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categoryPerformance.map((category, index) => {
            const revenueShare = (category.revenue / totalRevenue) * 100;
            const profitShare = (category.profit / totalProfit) * 100;
            const isTopCategory = index < 3;
            
            return (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className={isTopCategory ? 'border-primary/50' : ''}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: colors[index % colors.length] }}
                        />
                        {category.name}
                      </CardTitle>
                      <Badge variant={isTopCategory ? 'default' : 'outline'}>
                        #{category.revenueRank}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Product Count */}
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Package className="h-4 w-4" />
                        Productos
                      </span>
                      <span className="font-medium">{category.productCount}</span>
                    </div>

                    {/* Revenue */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Ingresos</span>
                        <span className="font-bold">{formatCurrency(category.revenue)}</span>
                      </div>
                      <Progress value={revenueShare} className="h-2" />
                      <p className="text-xs text-muted-foreground text-right">
                        {revenueShare.toFixed(1)}% del total
                      </p>
                    </div>

                    {/* Profit & Margin */}
                    <div className="grid grid-cols-2 gap-4 pt-2 border-t">
                      <div>
                        <p className="text-xs text-muted-foreground">Ganancia</p>
                        <p className="font-bold text-green-600">{formatCurrency(category.profit)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Margen</p>
                        <p className="font-bold flex items-center gap-1">
                          {category.marginPercentage}%
                          {category.marginPercentage >= 25 ? (
                            <TrendingUp className="h-4 w-4 text-green-500" />
                          ) : (
                            <TrendingDown className="h-4 w-4 text-red-500" />
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Ranking */}
                    <div className="flex items-center justify-between pt-2 border-t text-xs text-muted-foreground">
                      <span>Rank Ingresos: #{category.revenueRank}</span>
                      <span>Rank Ganancia: #{category.profitRank}</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Comparison Table */}
      <Card>
        <CardHeader>
          <CardTitle>Comparativa Detallada</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-4 font-medium">Categoria</th>
                  <th className="text-right p-4 font-medium">Productos</th>
                  <th className="text-right p-4 font-medium">Ingresos</th>
                  <th className="text-right p-4 font-medium">% Ingresos</th>
                  <th className="text-right p-4 font-medium">Costo</th>
                  <th className="text-right p-4 font-medium">Ganancia</th>
                  <th className="text-right p-4 font-medium">Margen</th>
                </tr>
              </thead>
              <tbody>
                {categoryPerformance.map((category, index) => (
                  <motion.tr
                    key={category.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.03 }}
                    className="border-b hover:bg-muted/30 transition-colors"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: colors[index % colors.length] }}
                        />
                        <span className="font-medium">{category.name}</span>
                      </div>
                    </td>
                    <td className="p-4 text-right">{category.productCount}</td>
                    <td className="p-4 text-right font-medium">{formatCurrency(category.revenue)}</td>
                    <td className="p-4 text-right">
                      <Badge variant="outline">
                        {((category.revenue / totalRevenue) * 100).toFixed(1)}%
                      </Badge>
                    </td>
                    <td className="p-4 text-right text-muted-foreground">{formatCurrency(category.cost)}</td>
                    <td className="p-4 text-right text-green-600 font-medium">{formatCurrency(category.profit)}</td>
                    <td className="p-4 text-right">
                      <Badge variant={category.marginPercentage >= 25 ? 'default' : 'secondary'}>
                        {category.marginPercentage}%
                      </Badge>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-muted/50 font-bold">
                  <td className="p-4">Total</td>
                  <td className="p-4 text-right">{totalProducts}</td>
                  <td className="p-4 text-right">{formatCurrency(totalRevenue)}</td>
                  <td className="p-4 text-right">100%</td>
                  <td className="p-4 text-right">{formatCurrency(totalRevenue - totalProfit)}</td>
                  <td className="p-4 text-right text-green-600">{formatCurrency(totalProfit)}</td>
                  <td className="p-4 text-right">{avgMargin.toFixed(1)}%</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
