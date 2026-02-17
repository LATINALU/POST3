'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Users,
  TrendingUp,
  Clock,
  DollarSign,
  ShoppingCart,
  Award,
  Target,
  Calendar,
  Download,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useReportsStore } from '@/store/reports-store';
import { formatCurrency } from '@/lib/utils';
import Link from 'next/link';

export default function EmployeesReportPage() {
  const { employeePerformance } = useReportsStore();
  const [period, setPeriod] = useState('month');

  const totalSales = employeePerformance.reduce((sum, e) => sum + e.salesAmount, 0);
  const totalTransactions = employeePerformance.reduce((sum, e) => sum + e.transactionCount, 0);
  const avgTicketAll = totalSales / totalTransactions;
  const totalHours = employeePerformance.reduce((sum, e) => sum + e.hoursWorked, 0);

  const topPerformer = employeePerformance.reduce((top, e) => 
    e.salesAmount > top.salesAmount ? e : top
  , employeePerformance[0]);

  const getRankColor = (index: number) => {
    if (index === 0) return 'bg-amber-500 text-white';
    if (index === 1) return 'bg-gray-400 text-white';
    if (index === 2) return 'bg-orange-400 text-white';
    return 'bg-muted text-muted-foreground';
  };

  const getRankLabel = (index: number) => {
    if (index === 0) return '🥇';
    if (index === 1) return '🥈';
    if (index === 2) return '🥉';
    return `#${index + 1}`;
  };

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
              <Users className="h-6 w-6" />
              Desempeno de Empleados
            </h1>
            <p className="text-muted-foreground">Metricas de productividad y ventas por empleado</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-[150px]">
              <Calendar className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Esta semana</SelectItem>
              <SelectItem value="month">Este mes</SelectItem>
              <SelectItem value="quarter">Trimestre</SelectItem>
              <SelectItem value="year">Este año</SelectItem>
            </SelectContent>
          </Select>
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
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Empleados Activos</p>
                <p className="text-2xl font-bold">{employeePerformance.length}</p>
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
                <p className="text-xs text-muted-foreground">Ventas Totales</p>
                <p className="text-2xl font-bold">{formatCurrency(totalSales)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-100">
                <Clock className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Horas Totales</p>
                <p className="text-2xl font-bold">{totalHours}h</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-100">
                <TrendingUp className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Ventas/Hora Prom.</p>
                <p className="text-2xl font-bold">{formatCurrency(totalSales / totalHours)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Performer Highlight */}
      <Card className="bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-200">
        <CardContent className="pt-6">
          <div className="flex items-center gap-6">
            <div className="relative">
              <Avatar className="h-20 w-20 border-4 border-amber-400">
                <AvatarFallback className="bg-amber-500 text-white text-2xl font-bold">
                  {topPerformer.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div className="absolute -top-2 -right-2 text-2xl">🏆</div>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Badge className="bg-amber-500">Mejor Desempeno</Badge>
              </div>
              <h3 className="text-xl font-bold">{topPerformer.name}</h3>
              <div className="grid grid-cols-4 gap-4 mt-3">
                <div>
                  <p className="text-xs text-muted-foreground">Ventas</p>
                  <p className="font-bold text-lg">{formatCurrency(topPerformer.salesAmount)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Transacciones</p>
                  <p className="font-bold text-lg">{topPerformer.transactionCount}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Ticket Prom.</p>
                  <p className="font-bold text-lg">{formatCurrency(topPerformer.avgTicket)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Ventas/Hora</p>
                  <p className="font-bold text-lg">{formatCurrency(topPerformer.salesPerHour)}</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Employee Rankings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* By Sales */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Ranking por Ventas
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[...employeePerformance]
              .sort((a, b) => b.salesAmount - a.salesAmount)
              .map((employee, index) => {
                const maxSales = Math.max(...employeePerformance.map(e => e.salesAmount));
                const progress = (employee.salesAmount / maxSales) * 100;
                
                return (
                  <motion.div
                    key={employee.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-center gap-4"
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${getRankColor(index)}`}>
                      {getRankLabel(index)}
                    </div>
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-primary/10 text-primary font-medium">
                        {employee.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{employee.name}</p>
                      <Progress value={progress} className="h-2 mt-1" />
                    </div>
                    <p className="font-bold">{formatCurrency(employee.salesAmount)}</p>
                  </motion.div>
                );
              })}
          </CardContent>
        </Card>

        {/* By Transactions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Ranking por Transacciones
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[...employeePerformance]
              .sort((a, b) => b.transactionCount - a.transactionCount)
              .map((employee, index) => {
                const maxTx = Math.max(...employeePerformance.map(e => e.transactionCount));
                const progress = (employee.transactionCount / maxTx) * 100;
                
                return (
                  <motion.div
                    key={employee.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-center gap-4"
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${getRankColor(index)}`}>
                      {getRankLabel(index)}
                    </div>
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-primary/10 text-primary font-medium">
                        {employee.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{employee.name}</p>
                      <Progress value={progress} className="h-2 mt-1" />
                    </div>
                    <p className="font-bold">{employee.transactionCount}</p>
                  </motion.div>
                );
              })}
          </CardContent>
        </Card>
      </div>

      {/* Detailed Table */}
      <Card>
        <CardHeader>
          <CardTitle>Detalle Completo</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-4 font-medium">Empleado</th>
                  <th className="text-right p-4 font-medium">Ventas</th>
                  <th className="text-right p-4 font-medium">Transacciones</th>
                  <th className="text-right p-4 font-medium">Ticket Prom.</th>
                  <th className="text-right p-4 font-medium">Items Vendidos</th>
                  <th className="text-right p-4 font-medium">Horas</th>
                  <th className="text-right p-4 font-medium">Ventas/Hora</th>
                  <th className="text-center p-4 font-medium">Meta</th>
                </tr>
              </thead>
              <tbody>
                {employeePerformance.map((employee, index) => {
                  const goal = 70000;
                  const goalProgress = (employee.salesAmount / goal) * 100;
                  
                  return (
                    <motion.tr
                      key={employee.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.05 }}
                      className="border-b hover:bg-muted/30 transition-colors"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback className="bg-primary/10 text-primary font-medium">
                              {employee.name.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{employee.name}</span>
                        </div>
                      </td>
                      <td className="p-4 text-right font-medium">
                        {formatCurrency(employee.salesAmount)}
                      </td>
                      <td className="p-4 text-right">
                        {employee.transactionCount}
                      </td>
                      <td className="p-4 text-right">
                        {formatCurrency(employee.avgTicket)}
                      </td>
                      <td className="p-4 text-right">
                        {employee.itemsSold}
                      </td>
                      <td className="p-4 text-right">
                        {employee.hoursWorked}h
                      </td>
                      <td className="p-4 text-right font-medium text-green-600">
                        {formatCurrency(employee.salesPerHour)}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2">
                          <Progress 
                            value={Math.min(goalProgress, 100)} 
                            className="w-16 h-2"
                          />
                          <Badge variant={goalProgress >= 100 ? 'default' : 'secondary'}>
                            {goalProgress.toFixed(0)}%
                          </Badge>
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
  );
}
