'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';

interface InventoryEdit {
  id: string;
  productId: string;
  product: {
    id: string;
    name: string;
    sku: string;
  };
  user: {
    id: string;
    username: string;
    fullName: string;
    defaultRole: string;
  };
  fieldChanged: string;
  oldValue: string;
  newValue: string;
  reason?: string;
  createdAt: string;
}

interface InventoryAuditLogProps {
  tenantId: string;
  productId?: string;
}

const fieldLabels: Record<string, string> = {
  stock: 'Stock',
  price: 'Precio',
  cost: 'Costo',
  name: 'Nombre',
  minStock: 'Stock Mínimo',
  isActive: 'Estado',
};

const reasonLabels: Record<string, { label: string; color: string }> = {
  sale: { label: 'Venta', color: 'bg-green-500' },
  purchase: { label: 'Compra', color: 'bg-blue-500' },
  adjustment: { label: 'Ajuste', color: 'bg-yellow-500' },
  damage: { label: 'Daño', color: 'bg-red-500' },
  return: { label: 'Devolución', color: 'bg-purple-500' },
  transfer: { label: 'Transferencia', color: 'bg-cyan-500' },
  price_update: { label: 'Actualización', color: 'bg-indigo-500' },
  cost_update: { label: 'Actualización', color: 'bg-indigo-500' },
  unspecified: { label: 'Sin especificar', color: 'bg-gray-500' },
};

export function InventoryAuditLog({ tenantId, productId }: InventoryAuditLogProps) {
  const [auditLog, setAuditLog] = useState<InventoryEdit[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    userId: 'all',
    fieldChanged: 'all',
    reason: 'all',
  });
  const [stats, setStats] = useState({
    totalChanges: 0,
    byField: {} as Record<string, number>,
    byUser: {} as Record<string, number>,
    byReason: {} as Record<string, number>,
  });

  useEffect(() => {
    loadAuditLog();
  }, [tenantId, productId, filters]);

  const loadAuditLog = async () => {
    setLoading(true);
    try {
      // API call would go here
      // const response = await fetch(`/api/tenant/${tenantId}/inventory/audit?...`);
      
      // Mock data
      const mockData: InventoryEdit[] = [
        {
          id: '1',
          productId: 'p1',
          product: { id: 'p1', name: 'Coca Cola 600ml', sku: 'BEB-001' },
          user: { id: 'u1', username: 'admin', fullName: 'Administrador', defaultRole: 'owner' },
          fieldChanged: 'stock',
          oldValue: '50',
          newValue: '48',
          reason: 'sale',
          createdAt: '2024-01-15T14:30:00',
        },
        {
          id: '2',
          productId: 'p1',
          product: { id: 'p1', name: 'Coca Cola 600ml', sku: 'BEB-001' },
          user: { id: 'u2', username: 'maria', fullName: 'María García', defaultRole: 'manager' },
          fieldChanged: 'price',
          oldValue: '18.00',
          newValue: '20.00',
          reason: 'price_update',
          createdAt: '2024-01-15T10:00:00',
        },
        {
          id: '3',
          productId: 'p2',
          product: { id: 'p2', name: 'Pan Bimbo Grande', sku: 'PAN-001' },
          user: { id: 'u3', username: 'juan', fullName: 'Juan Pérez', defaultRole: 'inventory' },
          fieldChanged: 'stock',
          oldValue: '20',
          newValue: '45',
          reason: 'purchase',
          createdAt: '2024-01-15T08:00:00',
        },
        {
          id: '4',
          productId: 'p3',
          product: { id: 'p3', name: 'Leche Lala 1L', sku: 'LAC-001' },
          user: { id: 'u3', username: 'juan', fullName: 'Juan Pérez', defaultRole: 'inventory' },
          fieldChanged: 'stock',
          oldValue: '30',
          newValue: '28',
          reason: 'damage',
          createdAt: '2024-01-14T16:00:00',
        },
        {
          id: '5',
          productId: 'p1',
          product: { id: 'p1', name: 'Coca Cola 600ml', sku: 'BEB-001' },
          user: { id: 'u1', username: 'admin', fullName: 'Administrador', defaultRole: 'owner' },
          fieldChanged: 'cost',
          oldValue: '12.00',
          newValue: '13.50',
          reason: 'cost_update',
          createdAt: '2024-01-14T09:00:00',
        },
      ];

      // Filter mock data
      let filtered = mockData;
      if (productId) {
        filtered = filtered.filter(log => log.productId === productId);
      }
      if (filters.userId !== 'all') {
        filtered = filtered.filter(log => log.user.id === filters.userId);
      }
      if (filters.fieldChanged !== 'all') {
        filtered = filtered.filter(log => log.fieldChanged === filters.fieldChanged);
      }
      if (filters.reason !== 'all') {
        filtered = filtered.filter(log => log.reason === filters.reason);
      }

      setAuditLog(filtered);

      // Calculate stats
      const byField: Record<string, number> = {};
      const byUser: Record<string, number> = {};
      const byReason: Record<string, number> = {};

      filtered.forEach(log => {
        byField[log.fieldChanged] = (byField[log.fieldChanged] || 0) + 1;
        byUser[log.user.fullName] = (byUser[log.user.fullName] || 0) + 1;
        const reason = log.reason || 'unspecified';
        byReason[reason] = (byReason[reason] || 0) + 1;
      });

      setStats({
        totalChanges: filtered.length,
        byField,
        byUser,
        byReason,
      });
    } catch (error) {
      console.error('Error loading audit log:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatValue = (field: string, value: string) => {
    if (field === 'price' || field === 'cost') {
      return `$${parseFloat(value).toFixed(2)}`;
    }
    if (field === 'isActive') {
      return value === 'true' ? 'Activo' : 'Inactivo';
    }
    return value;
  };

  const getValueDiff = (field: string, oldVal: string, newVal: string) => {
    if (field === 'stock' || field === 'price' || field === 'cost') {
      const diff = parseFloat(newVal) - parseFloat(oldVal);
      if (diff > 0) return { text: `+${diff}`, color: 'text-green-600' };
      if (diff < 0) return { text: `${diff}`, color: 'text-red-600' };
    }
    return null;
  };

  const getReasonInfo = (reason?: string) => {
    return reasonLabels[reason || 'unspecified'] || reasonLabels.unspecified;
  };

  const exportToCSV = () => {
    const headers = ['Fecha', 'Producto', 'SKU', 'Campo', 'Anterior', 'Nuevo', 'Razón', 'Usuario'];
    const rows = auditLog.map(log => [
      new Date(log.createdAt).toLocaleString('es-MX'),
      log.product.name,
      log.product.sku,
      fieldLabels[log.fieldChanged] || log.fieldChanged,
      log.oldValue,
      log.newValue,
      getReasonInfo(log.reason).label,
      log.user.fullName,
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-log-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total de Cambios</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalChanges}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Por Campo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-1">
              {Object.entries(stats.byField).map(([field, count]) => (
                <Badge key={field} variant="outline" className="text-xs">
                  {fieldLabels[field] || field}: {count}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Por Usuario</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-1">
              {Object.entries(stats.byUser).slice(0, 3).map(([user, count]) => (
                <Badge key={user} variant="secondary" className="text-xs">
                  {user}: {count}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Por Razón</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-1">
              {Object.entries(stats.byReason).map(([reason, count]) => {
                const info = getReasonInfo(reason);
                return (
                  <Badge key={reason} className={`${info.color} text-white text-xs`}>
                    {info.label}: {count}
                  </Badge>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Audit Log */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <CardTitle>
              {productId ? 'Historial del Producto' : 'Historial de Cambios de Inventario'}
            </CardTitle>
            <Button variant="outline" onClick={exportToCSV}>
              📥 Exportar CSV
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
            <div className="space-y-2">
              <Label>Desde</Label>
              <Input
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Hasta</Label>
              <Input
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Campo</Label>
              <Select
                value={filters.fieldChanged}
                onValueChange={(value) => setFilters({ ...filters, fieldChanged: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="stock">Stock</SelectItem>
                  <SelectItem value="price">Precio</SelectItem>
                  <SelectItem value="cost">Costo</SelectItem>
                  <SelectItem value="name">Nombre</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Razón</Label>
              <Select
                value={filters.reason}
                onValueChange={(value) => setFilters({ ...filters, reason: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  <SelectItem value="sale">Venta</SelectItem>
                  <SelectItem value="purchase">Compra</SelectItem>
                  <SelectItem value="adjustment">Ajuste</SelectItem>
                  <SelectItem value="damage">Daño</SelectItem>
                  <SelectItem value="return">Devolución</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button onClick={loadAuditLog} className="w-full">
                🔄 Actualizar
              </Button>
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="flex items-center justify-center p-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Usuario</TableHead>
                    {!productId && <TableHead>Producto</TableHead>}
                    <TableHead>Campo</TableHead>
                    <TableHead>Valor Anterior</TableHead>
                    <TableHead>Valor Nuevo</TableHead>
                    <TableHead>Razón</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {auditLog.map((log) => {
                    const diff = getValueDiff(log.fieldChanged, log.oldValue, log.newValue);
                    const reasonInfo = getReasonInfo(log.reason);
                    
                    return (
                      <TableRow key={log.id}>
                        <TableCell>
                          <div className="text-sm">
                            {new Date(log.createdAt).toLocaleDateString('es-MX')}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {new Date(log.createdAt).toLocaleTimeString('es-MX', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{log.user.fullName}</div>
                          <div className="text-xs text-muted-foreground">
                            {log.user.defaultRole}
                          </div>
                        </TableCell>
                        {!productId && (
                          <TableCell>
                            <div className="font-medium">{log.product.name}</div>
                            <div className="text-xs text-muted-foreground">
                              {log.product.sku}
                            </div>
                          </TableCell>
                        )}
                        <TableCell>
                          <Badge variant="outline">
                            {fieldLabels[log.fieldChanged] || log.fieldChanged}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="font-mono text-red-600">
                            {formatValue(log.fieldChanged, log.oldValue)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-green-600">
                              {formatValue(log.fieldChanged, log.newValue)}
                            </span>
                            {diff && (
                              <span className={`text-xs ${diff.color}`}>
                                ({diff.text})
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={`${reasonInfo.color} text-white`}>
                            {reasonInfo.label}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}

          {!loading && auditLog.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No se encontraron registros de cambios
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default InventoryAuditLog;
