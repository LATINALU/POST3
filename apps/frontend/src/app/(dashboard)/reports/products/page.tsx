'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Package,
  TrendingUp,
  TrendingDown,
  Search,
  Filter,
  Download,
  ArrowUpDown,
  Star,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { useReportsStore } from '@/store/reports-store';
import { formatCurrency } from '@/lib/utils';
import Link from 'next/link';

type SortField = 'quantitySold' | 'revenue' | 'profit' | 'margin';
type SortOrder = 'asc' | 'desc';

export default function ProductsReportPage() {
  const { topProducts, categoryPerformance } = useReportsStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortField, setSortField] = useState<SortField>('revenue');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const filteredProducts = topProducts
    .filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter(p => categoryFilter === 'all' || p.category === categoryFilter)
    .sort((a, b) => {
      const multiplier = sortOrder === 'desc' ? -1 : 1;
      return (a[sortField] - b[sortField]) * multiplier;
    });

  const totalRevenue = topProducts.reduce((sum, p) => sum + p.revenue, 0);
  const totalProfit = topProducts.reduce((sum, p) => sum + p.profit, 0);
  const totalQuantity = topProducts.reduce((sum, p) => sum + p.quantitySold, 0);
  const avgMargin = topProducts.reduce((sum, p) => sum + p.margin, 0) / topProducts.length;

  const categories = [...new Set(topProducts.map(p => p.category))];

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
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
              <Package className="h-6 w-6" />
              Reporte de Productos
            </h1>
            <p className="text-muted-foreground">Analisis detallado de rendimiento por producto</p>
          </div>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="h-4 w-4" />
          Exportar
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-muted-foreground">Ingresos Totales</p>
            <p className="text-2xl font-bold">{formatCurrency(totalRevenue)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-muted-foreground">Ganancia Total</p>
            <p className="text-2xl font-bold text-green-600">{formatCurrency(totalProfit)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-muted-foreground">Unidades Vendidas</p>
            <p className="text-2xl font-bold">{totalQuantity.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs text-muted-foreground">Margen Promedio</p>
            <p className="text-2xl font-bold">{avgMargin.toFixed(1)}%</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nombre o SKU..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-[180px]">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Categoria" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las categorias</SelectItem>
            {categories.map(cat => (
              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Products Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-4 font-medium">Rank</th>
                  <th className="text-left p-4 font-medium">Producto</th>
                  <th className="text-left p-4 font-medium">Categoria</th>
                  <th className="p-4 font-medium">
                    <button 
                      onClick={() => toggleSort('quantitySold')}
                      className="flex items-center gap-1 hover:text-primary"
                    >
                      Cantidad
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="p-4 font-medium">
                    <button 
                      onClick={() => toggleSort('revenue')}
                      className="flex items-center gap-1 hover:text-primary"
                    >
                      Ingresos
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="p-4 font-medium">
                    <button 
                      onClick={() => toggleSort('profit')}
                      className="flex items-center gap-1 hover:text-primary"
                    >
                      Ganancia
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="p-4 font-medium">
                    <button 
                      onClick={() => toggleSort('margin')}
                      className="flex items-center gap-1 hover:text-primary"
                    >
                      Margen
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="p-4 font-medium text-center">Rendimiento</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product, index) => {
                  const maxRevenue = Math.max(...topProducts.map(p => p.revenue));
                  const performance = (product.revenue / maxRevenue) * 100;
                  
                  return (
                    <motion.tr
                      key={product.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.03 }}
                      className="border-b hover:bg-muted/30 transition-colors"
                    >
                      <td className="p-4">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                          index === 0 ? 'bg-amber-100 text-amber-700' :
                          index === 1 ? 'bg-gray-100 text-gray-700' :
                          index === 2 ? 'bg-orange-100 text-orange-700' :
                          'bg-muted text-muted-foreground'
                        }`}>
                          {index < 3 ? <Star className="h-4 w-4" /> : index + 1}
                        </div>
                      </td>
                      <td className="p-4">
                        <div>
                          <p className="font-medium">{product.name}</p>
                          <p className="text-xs text-muted-foreground">{product.sku}</p>
                        </div>
                      </td>
                      <td className="p-4">
                        <Badge variant="outline">{product.category}</Badge>
                      </td>
                      <td className="p-4 text-center font-medium">
                        {product.quantitySold.toLocaleString()}
                      </td>
                      <td className="p-4 text-center font-medium">
                        {formatCurrency(product.revenue)}
                      </td>
                      <td className="p-4 text-center">
                        <span className="text-green-600 font-medium">
                          {formatCurrency(product.profit)}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <Badge variant={product.margin >= 25 ? 'default' : 'secondary'}>
                          {product.margin}%
                        </Badge>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Progress value={performance} className="w-20 h-2" />
                          <span className="text-xs text-muted-foreground w-10">
                            {performance.toFixed(0)}%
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

      {/* Category Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Rendimiento por Categoria</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categoryPerformance.map((category, index) => {
              const maxRevenue = Math.max(...categoryPerformance.map(c => c.revenue));
              const width = (category.revenue / maxRevenue) * 100;
              
              return (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-4 border rounded-lg space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">{category.name}</h4>
                    <Badge variant="outline">{category.productCount} productos</Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Ingresos</span>
                      <span className="font-medium">{formatCurrency(category.revenue)}</span>
                    </div>
                    <Progress value={width} className="h-2" />
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <p className="text-muted-foreground">Ganancia</p>
                      <p className="font-medium text-green-600">{formatCurrency(category.profit)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Margen</p>
                      <p className="font-medium">{category.marginPercentage}%</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
