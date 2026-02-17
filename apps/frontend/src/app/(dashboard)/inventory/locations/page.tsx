'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Warehouse,
  MapPin,
  Plus,
  Edit,
  Trash2,
  ArrowLeft,
  Package,
  TrendingUp,
  ArrowUpDown,
  Search,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { useAdvancedInventoryStore, InventoryLocation } from '@/store/advanced-inventory-store';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function InventoryLocationsPage() {
  const { locations, addLocation, products } = useAdvancedInventoryStore();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [newLocation, setNewLocation] = useState({
    name: '',
    code: '',
    type: 'warehouse' as const,
    address: '',
    capacity: '',
  });

  const filteredLocations = locations.filter(loc =>
    loc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    loc.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getLocationStats = (locationId: string) => {
    const productsInLocation = products.filter(p =>
      p.stockByLocation.some(s => s.locationId === locationId)
    );
    const totalStock = productsInLocation.reduce((sum, p) => {
      const stock = p.stockByLocation.find(s => s.locationId === locationId);
      return sum + (stock?.quantity || 0);
    }, 0);
    const totalValue = productsInLocation.reduce((sum, p) => {
      const stock = p.stockByLocation.find(s => s.locationId === locationId);
      return sum + ((stock?.quantity || 0) * p.price.retailPrice);
    }, 0);
    return { productsCount: productsInLocation.length, totalStock, totalValue };
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      warehouse: 'Almacen',
      shelf: 'Estante',
      display: 'Exhibidor',
      storage: 'Bodega',
    };
    return labels[type] || type;
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      warehouse: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
      shelf: 'bg-green-500/10 text-green-600 border-green-500/20',
      display: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
      storage: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
    };
    return colors[type] || 'bg-gray-500/10 text-gray-600';
  };

  const handleAddLocation = () => {
    if (!newLocation.name || !newLocation.code) {
      toast.error('Nombre y codigo son requeridos');
      return;
    }

    addLocation({
      name: newLocation.name,
      code: newLocation.code,
      type: newLocation.type,
      address: newLocation.address || undefined,
      capacity: newLocation.capacity ? parseInt(newLocation.capacity) : undefined,
      isActive: true,
    });

    toast.success('Ubicacion creada exitosamente');
    setShowAddDialog(false);
    setNewLocation({ name: '', code: '', type: 'warehouse', address: '', capacity: '' });
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/inventory/advanced">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Warehouse className="h-6 w-6" />
              Ubicaciones de Inventario
            </h1>
            <p className="text-muted-foreground">Gestiona almacenes, estantes y exhibidores</p>
          </div>
        </div>
        <Button onClick={() => setShowAddDialog(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Nueva Ubicacion
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar ubicaciones..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Locations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredLocations.map((location, index) => {
          const stats = getLocationStats(location.id);
          const occupancyPercent = location.capacity 
            ? Math.round((location.currentOccupancy / location.capacity) * 100)
            : 0;

          return (
            <motion.div
              key={location.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <MapPin className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{location.name}</CardTitle>
                        <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{location.code}</code>
                      </div>
                    </div>
                    <Badge variant="outline" className={getTypeColor(location.type)}>
                      {getTypeLabel(location.type)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 rounded-lg bg-muted/50">
                      <Package className="h-4 w-4 mx-auto text-muted-foreground mb-1" />
                      <p className="text-lg font-bold">{stats.productsCount}</p>
                      <p className="text-[10px] text-muted-foreground">Productos</p>
                    </div>
                    <div className="p-2 rounded-lg bg-muted/50">
                      <TrendingUp className="h-4 w-4 mx-auto text-muted-foreground mb-1" />
                      <p className="text-lg font-bold">{stats.totalStock}</p>
                      <p className="text-[10px] text-muted-foreground">Unidades</p>
                    </div>
                    <div className="p-2 rounded-lg bg-muted/50">
                      <ArrowUpDown className="h-4 w-4 mx-auto text-muted-foreground mb-1" />
                      <p className="text-lg font-bold">${(stats.totalValue / 1000).toFixed(1)}k</p>
                      <p className="text-[10px] text-muted-foreground">Valor</p>
                    </div>
                  </div>

                  {/* Capacity */}
                  {location.capacity && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Capacidad</span>
                        <span className="font-medium">
                          {location.currentOccupancy} / {location.capacity}
                        </span>
                      </div>
                      <Progress 
                        value={occupancyPercent} 
                        className={`h-2 ${occupancyPercent > 90 ? '[&>div]:bg-red-500' : occupancyPercent > 70 ? '[&>div]:bg-amber-500' : ''}`}
                      />
                    </div>
                  )}

                  {/* Address */}
                  {location.address && (
                    <p className="text-sm text-muted-foreground truncate">
                      {location.address}
                    </p>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      <Edit className="h-3 w-3 mr-1" />
                      Editar
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      Ver Stock
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {filteredLocations.length === 0 && (
        <div className="text-center py-12">
          <Warehouse className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
          <h3 className="font-semibold mb-2">No se encontraron ubicaciones</h3>
          <p className="text-muted-foreground text-sm mb-4">
            {searchTerm ? 'Intenta con otro termino de busqueda' : 'Crea tu primera ubicacion'}
          </p>
          {!searchTerm && (
            <Button onClick={() => setShowAddDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Nueva Ubicacion
            </Button>
          )}
        </div>
      )}

      {/* Add Location Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nueva Ubicacion</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre *</Label>
                <Input
                  id="name"
                  value={newLocation.name}
                  onChange={(e) => setNewLocation({ ...newLocation, name: e.target.value })}
                  placeholder="Almacen Principal"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="code">Codigo *</Label>
                <Input
                  id="code"
                  value={newLocation.code}
                  onChange={(e) => setNewLocation({ ...newLocation, code: e.target.value.toUpperCase() })}
                  placeholder="ALM-001"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">Tipo</Label>
                <select
                  id="type"
                  value={newLocation.type}
                  onChange={(e) => setNewLocation({ ...newLocation, type: e.target.value as any })}
                  className="w-full h-10 px-3 rounded-md border bg-background"
                >
                  <option value="warehouse">Almacen</option>
                  <option value="shelf">Estante</option>
                  <option value="display">Exhibidor</option>
                  <option value="storage">Bodega</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="capacity">Capacidad (opcional)</Label>
                <Input
                  id="capacity"
                  type="number"
                  value={newLocation.capacity}
                  onChange={(e) => setNewLocation({ ...newLocation, capacity: e.target.value })}
                  placeholder="100"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Direccion (opcional)</Label>
              <Input
                id="address"
                value={newLocation.address}
                onChange={(e) => setNewLocation({ ...newLocation, address: e.target.value })}
                placeholder="Calle, Numero, Ciudad"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>
              Cancelar
            </Button>
            <Button onClick={handleAddLocation}>
              Crear Ubicacion
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
