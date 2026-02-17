'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Package,
  Search,
  Plus,
  Filter,
  BarChart3,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Boxes,
  ArrowUpDown,
  Eye,
  Edit,
  Trash2,
  MoreHorizontal,
  RefreshCw,
  Download,
  Upload,
  ScanLine,
  MapPin,
  Clock,
  X,
  ChevronRight,
  Warehouse,
  Tag,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAdvancedInventoryStore, Product, StockAlert } from '@/store/advanced-inventory-store';
import { useMultiAuthStore } from '@/store/multi-auth-store';
import { formatCurrency } from '@/lib/utils';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function AdvancedInventoryPage() {
  const {
    products,
    categories,
    locations,
    alerts,
    movements,
    searchTerm,
    categoryFilter,
    setSearchTerm,
    setCategoryFilter,
    getFilteredProducts,
    calculateStats,
    markAlertAsRead,
    dismissAlert,
  } = useAdvancedInventoryStore();

  const { tenantAuth } = useMultiAuthStore();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showProductDetail, setShowProductDetail] = useState(false);
  const [showAlerts, setShowAlerts] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');

  const filteredProducts = getFilteredProducts();
  const stats = calculateStats();
  const unreadAlerts = alerts.filter(a => !a.isRead);

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      active: 'bg-green-500/10 text-green-600 border-green-500/20',
      inactive: 'bg-gray-500/10 text-gray-600 border-gray-500/20',
      discontinued: 'bg-red-500/10 text-red-600 border-red-500/20',
    };
    return styles[status] || styles.active;
  };

  const getStockStatus = (product: Product) => {
    if (product.totalStock === 0) return { label: 'Agotado', color: 'text-red-500 bg-red-500/10' };
    const lowStock = product.stockByLocation.some(s => s.quantity <= s.minStock);
    if (lowStock) return { label: 'Stock Bajo', color: 'text-amber-500 bg-amber-500/10' };
    return { label: 'En Stock', color: 'text-green-500 bg-green-500/10' };
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'low_stock': return <TrendingDown className="h-4 w-4 text-amber-500" />;
      case 'out_of_stock': return <X className="h-4 w-4 text-red-500" />;
      case 'expiring': return <Clock className="h-4 w-4 text-orange-500" />;
      case 'expired': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default: return <AlertTriangle className="h-4 w-4" />;
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Package className="h-8 w-8" />
            Inventario Avanzado
          </h1>
          <p className="text-muted-foreground">
            Gestion completa de productos y stock
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" className="gap-2">
            <Download className="h-4 w-4" />
            Exportar
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <Upload className="h-4 w-4" />
            Importar
          </Button>
          <Link href="/inventory/scanner">
            <Button variant="outline" size="sm" className="gap-2">
              <ScanLine className="h-4 w-4" />
              Escanear
            </Button>
          </Link>
          <Link href="/inventory/add">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Nuevo Producto
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-500/10">
                  <Package className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Productos</p>
                  <p className="text-xl font-bold">{stats.totalProducts}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-green-500/10">
                  <DollarSign className="h-5 w-5 text-green-500" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Valor Total</p>
                  <p className="text-xl font-bold">{formatCurrency(stats.totalValue)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-purple-500/10">
                  <TrendingUp className="h-5 w-5 text-purple-500" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Ganancia Est.</p>
                  <p className="text-xl font-bold">{formatCurrency(stats.totalValue - stats.totalCost)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className={stats.lowStockCount > 0 ? 'border-amber-500/50' : ''}>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-amber-500/10">
                  <TrendingDown className="h-5 w-5 text-amber-500" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Stock Bajo</p>
                  <p className="text-xl font-bold text-amber-500">{stats.lowStockCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className={stats.outOfStockCount > 0 ? 'border-red-500/50' : ''}>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-red-500/10">
                  <X className="h-5 w-5 text-red-500" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Agotados</p>
                  <p className="text-xl font-bold text-red-500">{stats.outOfStockCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-cyan-500/10">
                  <ArrowUpDown className="h-5 w-5 text-cyan-500" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Movimientos</p>
                  <p className="text-xl font-bold">{stats.monthlyMovements}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Alerts Banner */}
      {unreadAlerts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <span className="font-medium">
              Tienes {unreadAlerts.length} alerta{unreadAlerts.length > 1 ? 's' : ''} sin leer
            </span>
          </div>
          <Button variant="outline" size="sm" onClick={() => setShowAlerts(true)}>
            Ver Alertas
          </Button>
        </motion.div>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar - Categories */}
        <div className="lg:col-span-1 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Tag className="h-4 w-4" />
                Categorias
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[300px]">
                <div className="px-3 pb-3 space-y-1">
                  <button
                    onClick={() => setCategoryFilter(null)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                      !categoryFilter ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
                    }`}
                  >
                    <span>Todas</span>
                    <Badge variant="secondary">{products.length}</Badge>
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setCategoryFilter(cat.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                        categoryFilter === cat.id ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{cat.icon}</span>
                        <span>{cat.name}</span>
                      </span>
                      <Badge variant="secondary">{cat.productCount}</Badge>
                    </button>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Warehouse className="h-4 w-4" />
                Ubicaciones
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {locations.slice(0, 5).map((loc) => (
                <div key={loc.id} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <MapPin className="h-3 w-3 text-muted-foreground" />
                    {loc.name}
                  </span>
                  <span className="text-muted-foreground">
                    {loc.currentOccupancy}/{loc.capacity || '∞'}
                  </span>
                </div>
              ))}
              <Link href="/inventory/locations">
                <Button variant="ghost" size="sm" className="w-full mt-2">
                  Ver todas
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Main - Products List */}
        <div className="lg:col-span-3 space-y-4">
          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nombre, SKU o codigo de barras..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="icon">
                <Filter className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" onClick={() => setViewMode(viewMode === 'table' ? 'grid' : 'table')}>
                {viewMode === 'table' ? <Boxes className="h-4 w-4" /> : <BarChart3 className="h-4 w-4" />}
              </Button>
              <Button variant="outline" size="icon">
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Products Table */}
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-left p-4 font-medium text-sm">Producto</th>
                      <th className="text-left p-4 font-medium text-sm">SKU</th>
                      <th className="text-left p-4 font-medium text-sm">Categoria</th>
                      <th className="text-right p-4 font-medium text-sm">Stock</th>
                      <th className="text-right p-4 font-medium text-sm">Costo</th>
                      <th className="text-right p-4 font-medium text-sm">Precio</th>
                      <th className="text-center p-4 font-medium text-sm">Estado</th>
                      <th className="text-center p-4 font-medium text-sm">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((product, index) => {
                      const stockStatus = getStockStatus(product);
                      return (
                        <motion.tr
                          key={product.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: index * 0.05 }}
                          className="border-b hover:bg-muted/30 transition-colors cursor-pointer"
                          onClick={() => {
                            setSelectedProduct(product);
                            setShowProductDetail(true);
                          }}
                        >
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center text-lg">
                                {product.mainImageUrl ? (
                                  <img src={product.mainImageUrl} alt="" className="h-full w-full object-cover rounded-lg" />
                                ) : (
                                  categories.find(c => c.id === product.categoryId)?.icon || '📦'
                                )}
                              </div>
                              <div>
                                <p className="font-medium">{product.name}</p>
                                {product.barcode && (
                                  <p className="text-xs text-muted-foreground">{product.barcode}</p>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <code className="text-sm bg-muted px-2 py-1 rounded">{product.sku}</code>
                          </td>
                          <td className="p-4 text-sm">{product.categoryName}</td>
                          <td className="p-4 text-right">
                            <div className="flex flex-col items-end">
                              <span className="font-medium">{product.totalStock}</span>
                              <span className={`text-xs px-2 py-0.5 rounded-full ${stockStatus.color}`}>
                                {stockStatus.label}
                              </span>
                            </div>
                          </td>
                          <td className="p-4 text-right text-sm">{formatCurrency(product.price.costPrice)}</td>
                          <td className="p-4 text-right font-medium">{formatCurrency(product.price.retailPrice)}</td>
                          <td className="p-4 text-center">
                            <Badge variant="outline" className={getStatusBadge(product.status)}>
                              {product.status === 'active' ? 'Activo' : product.status === 'inactive' ? 'Inactivo' : 'Descontinuado'}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center justify-center gap-1">
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); }}>
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); }}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={(e) => { e.stopPropagation(); }}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {filteredProducts.length === 0 && (
                <div className="p-12 text-center">
                  <Package className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                  <h3 className="font-semibold mb-2">No se encontraron productos</h3>
                  <p className="text-muted-foreground text-sm">
                    Intenta con otro termino de busqueda o filtro
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Product Detail Dialog */}
      <Dialog open={showProductDetail} onOpenChange={setShowProductDetail}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Detalle del Producto</DialogTitle>
          </DialogHeader>
          {selectedProduct && (
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="h-20 w-20 rounded-xl bg-muted flex items-center justify-center text-3xl">
                  {categories.find(c => c.id === selectedProduct.categoryId)?.icon || '📦'}
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold">{selectedProduct.name}</h3>
                  <p className="text-muted-foreground">{selectedProduct.description}</p>
                  <div className="flex gap-2 mt-2">
                    <Badge variant="outline">{selectedProduct.sku}</Badge>
                    {selectedProduct.barcode && <Badge variant="secondary">{selectedProduct.barcode}</Badge>}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground">Stock Total</p>
                  <p className="text-2xl font-bold">{selectedProduct.totalStock}</p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground">Precio Venta</p>
                  <p className="text-2xl font-bold text-green-500">{formatCurrency(selectedProduct.price.retailPrice)}</p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground">Margen</p>
                  <p className="text-2xl font-bold">{selectedProduct.price.markupPercentage}%</p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Stock por Ubicacion</h4>
                <div className="space-y-2">
                  {selectedProduct.stockByLocation.map((stock) => (
                    <div key={stock.locationId} className="flex items-center justify-between p-3 rounded-lg border">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span>{stock.locationName}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-muted-foreground">Min: {stock.minStock}</span>
                        <span className={`font-medium ${stock.quantity <= stock.minStock ? 'text-amber-500' : ''}`}>
                          {stock.quantity} unidades
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <Button className="flex-1">
                  <Edit className="h-4 w-4 mr-2" />
                  Editar Producto
                </Button>
                <Button variant="outline" className="flex-1">
                  <ArrowUpDown className="h-4 w-4 mr-2" />
                  Ajustar Stock
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Alerts Dialog */}
      <Dialog open={showAlerts} onOpenChange={setShowAlerts}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Alertas de Inventario</DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-[400px]">
            <div className="space-y-3">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`p-4 rounded-lg border ${alert.isRead ? 'bg-muted/30' : 'bg-background'}`}
                >
                  <div className="flex items-start gap-3">
                    {getAlertIcon(alert.type)}
                    <div className="flex-1">
                      <p className="font-medium text-sm">{alert.productName}</p>
                      <p className="text-xs text-muted-foreground">{alert.productSku}</p>
                      <p className="text-sm mt-1">
                        {alert.type === 'low_stock' && `Stock bajo: ${alert.currentStock} unidades (min: ${alert.threshold})`}
                        {alert.type === 'out_of_stock' && 'Producto agotado'}
                        {alert.type === 'expiring' && `Caduca el ${new Date(alert.expiryDate!).toLocaleDateString()}`}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => dismissAlert(alert.id)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
