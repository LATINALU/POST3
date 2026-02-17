'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Settings,
  Building2,
  CreditCard,
  Receipt,
  Bell,
  Users,
  Store,
  Save,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useSettingsStore, BUSINESS_TYPES, BusinessType } from '@/store/settings-store';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { settings, updateSettings, setBusinessType } = useSettingsStore();
  const [activeTab, setActiveTab] = useState<'business' | 'type' | 'sales' | 'notifications'>('business');

  const handleSave = () => {
    toast.success('Configuración guardada correctamente');
  };

  const tabs = [
    { id: 'business', label: 'Negocio', icon: Building2 },
    { id: 'type', label: 'Tipo de Negocio', icon: Store },
    { id: 'sales', label: 'Ventas', icon: CreditCard },
    { id: 'notifications', label: 'Notificaciones', icon: Bell },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Settings className="h-8 w-8" />
            Configuración
          </h1>
          <p className="text-muted-foreground">
            Personaliza tu sistema de punto de venta
          </p>
        </div>
        <Button onClick={handleSave} className="gap-2">
          <Save className="h-4 w-4" />
          Guardar Cambios
        </Button>
      </div>

      <div className="flex gap-6">
        <div className="w-64 space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                activeTab === tab.id
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-muted'
              }`}
            >
              <tab.icon className="h-5 w-5" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1">
          {activeTab === 'business' && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <Card>
                <CardHeader>
                  <CardTitle>Información del Negocio</CardTitle>
                  <CardDescription>
                    Datos que aparecerán en tus tickets y facturas
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Nombre del Negocio</Label>
                      <Input
                        value={settings.businessName}
                        onChange={(e) => updateSettings({ businessName: e.target.value })}
                        placeholder="Mi Negocio"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>RFC / ID Fiscal</Label>
                      <Input
                        value={settings.taxId}
                        onChange={(e) => updateSettings({ taxId: e.target.value })}
                        placeholder="XAXX010101000"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Dirección</Label>
                    <Input
                      value={settings.address}
                      onChange={(e) => updateSettings({ address: e.target.value })}
                      placeholder="Calle, Número, Colonia, Ciudad"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Teléfono</Label>
                      <Input
                        value={settings.phone}
                        onChange={(e) => updateSettings({ phone: e.target.value })}
                        placeholder="555-123-4567"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <Input
                        type="email"
                        value={settings.email}
                        onChange={(e) => updateSettings({ email: e.target.value })}
                        placeholder="negocio@email.com"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Tickets y Recibos</CardTitle>
                  <CardDescription>
                    Personaliza los mensajes de tus tickets
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Encabezado del Ticket</Label>
                    <Input
                      value={settings.receiptHeader}
                      onChange={(e) => updateSettings({ receiptHeader: e.target.value })}
                      placeholder="¡Gracias por su compra!"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Pie del Ticket</Label>
                    <Input
                      value={settings.receiptFooter}
                      onChange={(e) => updateSettings({ receiptFooter: e.target.value })}
                      placeholder="Vuelva pronto"
                    />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {activeTab === 'type' && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <Card>
                <CardHeader>
                  <CardTitle>Tipo de Negocio</CardTitle>
                  <CardDescription>
                    Selecciona el tipo de negocio para activar funciones especializadas
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                    {BUSINESS_TYPES.map((type) => (
                      <motion.button
                        key={type.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setBusinessType(type.id)}
                        className={`relative p-4 rounded-xl border-2 text-left transition-all ${
                          settings.businessType === type.id
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        {settings.businessType === type.id && (
                          <div className="absolute top-2 right-2">
                            <Check className="h-5 w-5 text-primary" />
                          </div>
                        )}
                        <div
                          className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl mb-3"
                          style={{ backgroundColor: `${type.color}20` }}
                        >
                          {type.icon}
                        </div>
                        <h3 className="font-semibold mb-1">{type.name}</h3>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {type.description}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-1">
                          {type.features.slice(0, 2).map((feature) => (
                            <span
                              key={feature}
                              className="text-xs px-2 py-0.5 rounded-full bg-muted"
                            >
                              {feature}
                            </span>
                          ))}
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {settings.businessType === 'restaurant' && (
                <Card className="border-orange-500/50 bg-orange-500/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      🍽️ Modo Restaurante
                    </CardTitle>
                    <CardDescription>
                      Configuración especial para restaurantes y negocios de comida
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Número de Mesas</Label>
                        <Input
                          type="number"
                          value={settings.tableCount}
                          onChange={(e) => updateSettings({ tableCount: parseInt(e.target.value) || 10 })}
                          min={1}
                          max={100}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Propinas</Label>
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="enableTips"
                            checked={settings.enableTips}
                            onChange={(e) => updateSettings({ enableTips: e.target.checked })}
                            className="rounded"
                          />
                          <label htmlFor="enableTips" className="text-sm">
                            Habilitar propinas
                          </label>
                        </div>
                      </div>
                    </div>
                    <Button
                      className="w-full gap-2 bg-orange-500 hover:bg-orange-600"
                      onClick={() => window.location.href = '/restaurant'}
                    >
                      🍽️ Ir al Modo Restaurante
                    </Button>
                  </CardContent>
                </Card>
              )}
            </motion.div>
          )}

          {activeTab === 'sales' && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <Card>
                <CardHeader>
                  <CardTitle>Configuración de Ventas</CardTitle>
                  <CardDescription>
                    Impuestos, moneda y opciones de venta
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Moneda</Label>
                      <select
                        value={settings.currency}
                        onChange={(e) => updateSettings({ currency: e.target.value })}
                        className="w-full px-3 py-2 rounded-md border bg-background"
                      >
                        <option value="MXN">MXN - Peso Mexicano</option>
                        <option value="USD">USD - Dólar Americano</option>
                        <option value="EUR">EUR - Euro</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label>Tasa de Impuesto (%)</Label>
                      <Input
                        type="number"
                        value={settings.taxRate}
                        onChange={(e) => updateSettings({ taxRate: parseFloat(e.target.value) || 0 })}
                        min={0}
                        max={100}
                        step={0.5}
                      />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="enableCustomers"
                        checked={settings.enableCustomers}
                        onChange={(e) => updateSettings({ enableCustomers: e.target.checked })}
                        className="rounded"
                      />
                      <div>
                        <label htmlFor="enableCustomers" className="font-medium">
                          Gestión de Clientes
                        </label>
                        <p className="text-xs text-muted-foreground">
                          Registrar y gestionar clientes para historial de compras
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="enableCredit"
                        checked={settings.enableCredit}
                        onChange={(e) => updateSettings({ enableCredit: e.target.checked })}
                        className="rounded"
                      />
                      <div>
                        <label htmlFor="enableCredit" className="font-medium">
                          Ventas a Crédito
                        </label>
                        <p className="text-xs text-muted-foreground">
                          Permitir que clientes compren a crédito con límite
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {activeTab === 'notifications' && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <Card>
                <CardHeader>
                  <CardTitle>Alertas de Inventario</CardTitle>
                  <CardDescription>
                    Configura cuando recibir alertas de stock bajo
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="enableInventoryAlerts"
                      checked={settings.enableInventoryAlerts}
                      onChange={(e) => updateSettings({ enableInventoryAlerts: e.target.checked })}
                      className="rounded"
                    />
                    <div>
                      <label htmlFor="enableInventoryAlerts" className="font-medium">
                        Alertas de Stock Bajo
                      </label>
                      <p className="text-xs text-muted-foreground">
                        Recibir notificaciones cuando productos estén bajos de stock
                      </p>
                    </div>
                  </div>
                  {settings.enableInventoryAlerts && (
                    <div className="space-y-2">
                      <Label>Umbral de Stock Bajo (unidades)</Label>
                      <Input
                        type="number"
                        value={settings.lowStockThreshold}
                        onChange={(e) => updateSettings({ lowStockThreshold: parseInt(e.target.value) || 10 })}
                        min={1}
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
