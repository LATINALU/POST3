'use client';

import { useState } from 'react';
import {
  Settings,
  LayoutGrid,
  Printer,
  Bell,
  Clock,
  Users,
  DollarSign,
  Palette,
  Save,
  ChefHat,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type SettingsTab = 'general' | 'floor' | 'kitchen' | 'printing' | 'notifications' | 'appearance';

const tabs: { id: SettingsTab; name: string; icon: React.ReactNode }[] = [
  { id: 'general', name: 'General', icon: <Settings className="w-4 h-4" /> },
  { id: 'floor', name: 'Piso', icon: <LayoutGrid className="w-4 h-4" /> },
  { id: 'kitchen', name: 'Cocina', icon: <ChefHat className="w-4 h-4" /> },
  { id: 'printing', name: 'Impresión', icon: <Printer className="w-4 h-4" /> },
  { id: 'notifications', name: 'Notificaciones', icon: <Bell className="w-4 h-4" /> },
  { id: 'appearance', name: 'Apariencia', icon: <Palette className="w-4 h-4" /> },
];

export function RestaurantSettings() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const [settings, setSettings] = useState({
    // General
    restaurantName: 'La Casa del Sabor',
    defaultTipPercentage: 10,
    taxRate: 16,
    autoSendToKitchen: false,
    requirePinForDiscount: true,
    
    // Floor
    showTableNumbers: true,
    showTableCapacity: true,
    autoAssignTables: false,
    tableShape: 'round',
    
    // Kitchen
    urgentOrderTime: 30,
    defaultPreparationTime: 15,
    enablePriorityOrders: true,
    showAllStations: true,
    
    // Printing
    autoPrintKitchenTickets: true,
    printReceiptOnClose: true,
    receiptPrinter: 'default',
    kitchenPrinter: 'kitchen',
    
    // Notifications
    soundEnabled: true,
    newOrderAlert: true,
    readyOrderAlert: true,
    urgentOrderAlert: true,
    
    // Appearance
    theme: 'dark',
    accentColor: 'orange',
    compactMode: false,
  });

  const handleChange = (key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    console.log('Saving settings:', settings);
    // TODO: Save to backend
  };

  return (
    <div className="h-full bg-gradient-to-br from-gray-900 to-gray-800 text-white flex">
      {/* Sidebar */}
      <div className="w-64 bg-gray-800 border-r border-gray-700 p-4">
        <h2 className="text-lg font-bold mb-4 flex items-center">
          <Settings className="w-5 h-5 mr-2 text-gray-400" />
          Configuración
        </h2>
        
        <nav className="space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors',
                activeTab === tab.id
                  ? 'bg-gray-700 text-white'
                  : 'text-gray-400 hover:bg-gray-700/50 hover:text-white'
              )}
            >
              {tab.icon}
              <span>{tab.name}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-2xl">
          {activeTab === 'general' && (
            <div className="space-y-6">
              <h3 className="text-xl font-bold">Configuración General</h3>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="restaurantName">Nombre del Restaurante</Label>
                  <Input
                    id="restaurantName"
                    value={settings.restaurantName}
                    onChange={(e) => handleChange('restaurantName', e.target.value)}
                    className="mt-1 bg-gray-700 border-gray-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="defaultTip">Propina Predeterminada (%)</Label>
                    <Input
                      id="defaultTip"
                      type="number"
                      value={settings.defaultTipPercentage}
                      onChange={(e) => handleChange('defaultTipPercentage', Number(e.target.value))}
                      className="mt-1 bg-gray-700 border-gray-600"
                    />
                  </div>
                  <div>
                    <Label htmlFor="taxRate">Tasa de Impuesto (%)</Label>
                    <Input
                      id="taxRate"
                      type="number"
                      value={settings.taxRate}
                      onChange={(e) => handleChange('taxRate', Number(e.target.value))}
                      className="mt-1 bg-gray-700 border-gray-600"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg cursor-pointer">
                    <div>
                      <div className="font-medium">Envío automático a cocina</div>
                      <div className="text-sm text-gray-400">Enviar orden automáticamente al confirmar</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.autoSendToKitchen}
                      onChange={(e) => handleChange('autoSendToKitchen', e.target.checked)}
                      className="w-5 h-5 rounded"
                    />
                  </label>

                  <label className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg cursor-pointer">
                    <div>
                      <div className="font-medium">Requerir PIN para descuentos</div>
                      <div className="text-sm text-gray-400">Solicitar PIN de supervisor para aplicar descuentos</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.requirePinForDiscount}
                      onChange={(e) => handleChange('requirePinForDiscount', e.target.checked)}
                      className="w-5 h-5 rounded"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'floor' && (
            <div className="space-y-6">
              <h3 className="text-xl font-bold">Configuración del Piso</h3>
              
              <div className="space-y-3">
                <label className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg cursor-pointer">
                  <div>
                    <div className="font-medium">Mostrar números de mesa</div>
                    <div className="text-sm text-gray-400">Mostrar el número en cada mesa del plano</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.showTableNumbers}
                    onChange={(e) => handleChange('showTableNumbers', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg cursor-pointer">
                  <div>
                    <div className="font-medium">Mostrar capacidad</div>
                    <div className="text-sm text-gray-400">Mostrar la capacidad de cada mesa</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.showTableCapacity}
                    onChange={(e) => handleChange('showTableCapacity', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg cursor-pointer">
                  <div>
                    <div className="font-medium">Asignación automática</div>
                    <div className="text-sm text-gray-400">Sugerir mesa automáticamente según disponibilidad</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.autoAssignTables}
                    onChange={(e) => handleChange('autoAssignTables', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                </label>
              </div>

              <div>
                <Label>Forma de mesas predeterminada</Label>
                <div className="flex space-x-3 mt-2">
                  {['round', 'square', 'rectangle'].map((shape) => (
                    <button
                      key={shape}
                      onClick={() => handleChange('tableShape', shape)}
                      className={cn(
                        'px-4 py-2 rounded-lg transition-colors',
                        settings.tableShape === shape
                          ? 'bg-orange-500 text-white'
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      )}
                    >
                      {shape === 'round' && 'Redonda'}
                      {shape === 'square' && 'Cuadrada'}
                      {shape === 'rectangle' && 'Rectangular'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'kitchen' && (
            <div className="space-y-6">
              <h3 className="text-xl font-bold">Configuración de Cocina</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="urgentTime">Tiempo para urgente (min)</Label>
                  <Input
                    id="urgentTime"
                    type="number"
                    value={settings.urgentOrderTime}
                    onChange={(e) => handleChange('urgentOrderTime', Number(e.target.value))}
                    className="mt-1 bg-gray-700 border-gray-600"
                  />
                  <p className="text-xs text-gray-400 mt-1">Tiempo después del cual una orden se marca como urgente</p>
                </div>
                <div>
                  <Label htmlFor="prepTime">Tiempo preparación (min)</Label>
                  <Input
                    id="prepTime"
                    type="number"
                    value={settings.defaultPreparationTime}
                    onChange={(e) => handleChange('defaultPreparationTime', Number(e.target.value))}
                    className="mt-1 bg-gray-700 border-gray-600"
                  />
                  <p className="text-xs text-gray-400 mt-1">Tiempo estimado de preparación por defecto</p>
                </div>
              </div>

              <div className="space-y-3">
                <label className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg cursor-pointer">
                  <div>
                    <div className="font-medium">Órdenes prioritarias</div>
                    <div className="text-sm text-gray-400">Permitir marcar órdenes como prioritarias</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.enablePriorityOrders}
                    onChange={(e) => handleChange('enablePriorityOrders', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg cursor-pointer">
                  <div>
                    <div className="font-medium">Mostrar todas las estaciones</div>
                    <div className="text-sm text-gray-400">Ver items de todas las estaciones en una vista</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.showAllStations}
                    onChange={(e) => handleChange('showAllStations', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                </label>
              </div>
            </div>
          )}

          {activeTab === 'printing' && (
            <div className="space-y-6">
              <h3 className="text-xl font-bold">Configuración de Impresión</h3>
              
              <div className="space-y-3">
                <label className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg cursor-pointer">
                  <div>
                    <div className="font-medium">Imprimir tickets de cocina</div>
                    <div className="text-sm text-gray-400">Imprimir automáticamente al enviar a cocina</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.autoPrintKitchenTickets}
                    onChange={(e) => handleChange('autoPrintKitchenTickets', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg cursor-pointer">
                  <div>
                    <div className="font-medium">Imprimir recibo al cerrar</div>
                    <div className="text-sm text-gray-400">Imprimir recibo automáticamente al cerrar mesa</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.printReceiptOnClose}
                    onChange={(e) => handleChange('printReceiptOnClose', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="receiptPrinter">Impresora de recibos</Label>
                  <select
                    id="receiptPrinter"
                    value={settings.receiptPrinter}
                    onChange={(e) => handleChange('receiptPrinter', e.target.value)}
                    className="mt-1 w-full p-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  >
                    <option value="default">Impresora Principal</option>
                    <option value="pos">Impresora POS</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="kitchenPrinter">Impresora de cocina</Label>
                  <select
                    id="kitchenPrinter"
                    value={settings.kitchenPrinter}
                    onChange={(e) => handleChange('kitchenPrinter', e.target.value)}
                    className="mt-1 w-full p-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  >
                    <option value="kitchen">Impresora Cocina</option>
                    <option value="bar">Impresora Bar</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <h3 className="text-xl font-bold">Configuración de Notificaciones</h3>
              
              <div className="space-y-3">
                <label className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg cursor-pointer">
                  <div>
                    <div className="font-medium">Sonidos habilitados</div>
                    <div className="text-sm text-gray-400">Reproducir sonidos para alertas</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.soundEnabled}
                    onChange={(e) => handleChange('soundEnabled', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg cursor-pointer">
                  <div>
                    <div className="font-medium">Alerta de nueva orden</div>
                    <div className="text-sm text-gray-400">Notificar cuando llega una nueva orden</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.newOrderAlert}
                    onChange={(e) => handleChange('newOrderAlert', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg cursor-pointer">
                  <div>
                    <div className="font-medium">Alerta de orden lista</div>
                    <div className="text-sm text-gray-400">Notificar cuando una orden está lista</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.readyOrderAlert}
                    onChange={(e) => handleChange('readyOrderAlert', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg cursor-pointer">
                  <div>
                    <div className="font-medium">Alerta de orden urgente</div>
                    <div className="text-sm text-gray-400">Notificar cuando una orden se vuelve urgente</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.urgentOrderAlert}
                    onChange={(e) => handleChange('urgentOrderAlert', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                </label>
              </div>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="space-y-6">
              <h3 className="text-xl font-bold">Apariencia</h3>
              
              <div>
                <Label>Tema</Label>
                <div className="flex space-x-3 mt-2">
                  {['dark', 'light', 'system'].map((theme) => (
                    <button
                      key={theme}
                      onClick={() => handleChange('theme', theme)}
                      className={cn(
                        'px-4 py-2 rounded-lg transition-colors',
                        settings.theme === theme
                          ? 'bg-orange-500 text-white'
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      )}
                    >
                      {theme === 'dark' && 'Oscuro'}
                      {theme === 'light' && 'Claro'}
                      {theme === 'system' && 'Sistema'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label>Color de acento</Label>
                <div className="flex space-x-3 mt-2">
                  {['orange', 'blue', 'green', 'purple', 'red'].map((color) => (
                    <button
                      key={color}
                      onClick={() => handleChange('accentColor', color)}
                      className={cn(
                        'w-10 h-10 rounded-full transition-transform',
                        settings.accentColor === color && 'ring-2 ring-white ring-offset-2 ring-offset-gray-800 scale-110',
                        color === 'orange' && 'bg-orange-500',
                        color === 'blue' && 'bg-blue-500',
                        color === 'green' && 'bg-green-500',
                        color === 'purple' && 'bg-purple-500',
                        color === 'red' && 'bg-red-500'
                      )}
                    />
                  ))}
                </div>
              </div>

              <label className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg cursor-pointer">
                <div>
                  <div className="font-medium">Modo compacto</div>
                  <div className="text-sm text-gray-400">Reducir espaciado para mostrar más información</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.compactMode}
                  onChange={(e) => handleChange('compactMode', e.target.checked)}
                  className="w-5 h-5 rounded"
                />
              </label>
            </div>
          )}

          {/* Save Button */}
          <div className="mt-8 pt-6 border-t border-gray-700">
            <Button
              onClick={handleSave}
              className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
            >
              <Save className="w-4 h-4 mr-2" />
              Guardar Cambios
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RestaurantSettings;
