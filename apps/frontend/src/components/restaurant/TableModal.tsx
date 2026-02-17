'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Minus,
  Plus,
  ShoppingCart,
  Send,
  CreditCard,
  Split,
  Trash2,
  Settings,
  Clock,
  Users,
  ChefHat,
  Check,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  useRestaurantStore,
  RestaurantTable,
  RestaurantOrder,
  MenuItem,
  OrderItem,
} from '@/store/restaurant-store';
import { Button } from '@/components/ui/button';
import { SplitBill } from './SplitBill';

interface TableModalProps {
  table: RestaurantTable;
  onClose: () => void;
}

type Tab = 'order' | 'details' | 'split' | 'history';

const categories = [
  { id: 'entradas', name: 'Entradas', icon: '🥗' },
  { id: 'sopas', name: 'Sopas', icon: '🍜' },
  { id: 'principales', name: 'Principales', icon: '🍖' },
  { id: 'parrilla', name: 'Parrilla', icon: '🔥' },
  { id: 'mariscos', name: 'Mariscos', icon: '🦐' },
  { id: 'bebidas', name: 'Bebidas', icon: '🥤' },
  { id: 'cockteles', name: 'Cócteles', icon: '🍹' },
  { id: 'postres', name: 'Postres', icon: '🍰' },
];

export function TableModal({ table, onClose }: TableModalProps) {
  const {
    menuCategories,
    menuItems,
    orders,
    getOrderByTable,
    createOrder,
    addItemToOrder,
    updateItemQuantity,
    removeItemFromOrder,
    sendToKitchen,
  } = useRestaurantStore();

  const [activeTab, setActiveTab] = useState<Tab>('order');
  const [selectedCategory, setSelectedCategory] = useState(menuCategories[0]?.id || 'entradas');
  const [customerCount, setCustomerCount] = useState(table.currentGuests || 2);
  const [searchTerm, setSearchTerm] = useState('');

  const order = getOrderByTable(table.id);

  const filteredProducts = useMemo(() => {
    return menuItems.filter(item => {
      const matchesCategory = item.categoryId === selectedCategory;
      const matchesSearch = !searchTerm || 
        item.name.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch && item.isAvailable;
    });
  }, [menuItems, selectedCategory, searchTerm]);

  const handleAddItem = (item: MenuItem) => {
    if (!order) {
      const newOrder = createOrder(table.id, customerCount, 'Mesero');
      if (newOrder) {
        addItemToOrder(newOrder.id, {
          menuItemId: item.id,
          quantity: 1,
          notes: '',
          modifiers: [],
        });
      }
    } else {
      addItemToOrder(order.id, {
        menuItemId: item.id,
        quantity: 1,
        notes: '',
        modifiers: [],
      });
    }
  };

  const handleUpdateQuantity = (itemId: string, delta: number) => {
    if (!order) return;
    const item = order.items.find(i => i.id === itemId);
    if (!item) return;
    
    const newQuantity = item.quantity + delta;
    if (newQuantity <= 0) {
      removeItemFromOrder(order.id, itemId);
    } else {
      updateItemQuantity(order.id, itemId, newQuantity);
    }
  };

  const handleSendToKitchen = () => {
    if (!order) return;
    sendToKitchen(order.id);
    onClose();
  };

  const calculateSubtotal = () => {
    if (!order) return 0;
    return order.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  };

  const subtotal = calculateSubtotal();
  const tax = subtotal * 0.16;
  const tip = subtotal * 0.10;
  const total = subtotal + tax + tip;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-gray-800 rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-gray-900 to-gray-800 p-6 border-b border-gray-700">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-2xl font-bold text-white">Mesa {table.tableNumber}</h2>
              <p className="text-gray-400">{table.areaId} • Capacidad: {table.capacity} personas</p>
            </div>

            <div className="flex items-center space-x-4">
              {/* Customer Count */}
              <div className="flex items-center space-x-3">
                <span className="text-gray-400">Comensales:</span>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setCustomerCount(Math.max(1, customerCount - 1))}
                    className="w-8 h-8 bg-gray-700 rounded-lg flex items-center justify-center hover:bg-gray-600 text-white"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center text-xl font-bold text-white">{customerCount}</span>
                  <button
                    onClick={() => setCustomerCount(Math.min(table.capacity, customerCount + 1))}
                    className="w-8 h-8 bg-gray-700 rounded-lg flex items-center justify-center hover:bg-gray-600 text-white"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex space-x-1">
            {(['order', 'details', 'split', 'history'] as Tab[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  'px-6 py-3 rounded-t-lg font-medium transition-colors',
                  activeTab === tab
                    ? 'bg-gray-800 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                )}
              >
                {tab === 'order' && 'Ordenar'}
                {tab === 'details' && 'Detalles'}
                {tab === 'split' && 'Dividir Cuenta'}
                {tab === 'history' && 'Historial'}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-1 overflow-hidden">
          {activeTab === 'order' && (
            <>
              {/* Menu Panel */}
              <div className="w-2/5 border-r border-gray-700 flex flex-col">
                {/* Categories */}
                <div className="p-4 border-b border-gray-700">
                  <div className="flex space-x-2 overflow-x-auto pb-2">
                    {menuCategories.filter(c => c.isActive).map((category) => (
                      <button
                        key={category.id}
                        onClick={() => setSelectedCategory(category.id)}
                        className={cn(
                          'px-4 py-2 rounded-lg whitespace-nowrap flex items-center space-x-2 transition-colors',
                          selectedCategory === category.id
                            ? 'bg-orange-500 text-white'
                            : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                        )}
                      >
                        <span>{category.icon}</span>
                        <span>{category.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Menu Items */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {filteredProducts.map((item) => (
                    <motion.div
                      key={item.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleAddItem(item)}
                      className="bg-gray-700/50 hover:bg-gray-700 rounded-lg p-4 cursor-pointer transition-colors"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-bold text-lg text-white">{item.name}</h4>
                          <p className="text-sm text-gray-400">{item.description}</p>
                        </div>
                        <span className="text-lg font-bold text-green-400">
                          ${item.price.toFixed(2)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between mt-3 text-sm">
                        <span className="text-gray-400 flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          {item.preparationTime} min
                        </span>

                        {item.modifiers && item.modifiers.length > 0 && (
                          <span className="text-blue-400 flex items-center">
                            <Settings className="w-4 h-4 mr-1" />
                            Personalizable
                          </span>
                        )}
                      </div>
                    </motion.div>
                  ))}

                  {filteredProducts.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                      <ChefHat className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No hay productos en esta categoría</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Order Panel */}
              <div className="w-3/5 flex flex-col">
                <div className="flex-1 overflow-y-auto p-6">
                  <h3 className="text-xl font-bold text-white mb-4">Orden Actual</h3>

                  {!order || order.items.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <ShoppingCart className="w-16 h-16 mx-auto mb-4 opacity-50" />
                      <p className="text-lg">No hay items en la orden</p>
                      <p className="text-sm">Selecciona items del menú</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <AnimatePresence>
                        {order.items.map((item) => (
                          <motion.div
                            key={item.id}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="bg-gray-700/50 rounded-lg p-4"
                          >
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <h4 className="font-bold text-white">{item.productName}</h4>
                                {item.specialInstructions && (
                                  <p className="text-sm text-gray-400 italic mt-1">
                                    "{item.specialInstructions}"
                                  </p>
                                )}
                              </div>

                              <div className="text-right">
                                <div className="text-xl font-bold text-white">
                                  ${(item.quantity * item.unitPrice).toFixed(2)}
                                </div>
                                <div className="text-sm text-gray-400">
                                  {item.quantity} × ${item.unitPrice.toFixed(2)}
                                </div>
                              </div>
                            </div>

                            <div className="flex justify-between items-center">
                              <div className="flex items-center space-x-2">
                                <button
                                  onClick={() => handleUpdateQuantity(item.id, -1)}
                                  className="w-8 h-8 bg-gray-600 rounded-lg flex items-center justify-center hover:bg-gray-500 text-white"
                                >
                                  <Minus className="w-4 h-4" />
                                </button>

                                <span className="w-12 text-center font-bold text-white">{item.quantity}</span>

                                <button
                                  onClick={() => handleUpdateQuantity(item.id, 1)}
                                  className="w-8 h-8 bg-gray-600 rounded-lg flex items-center justify-center hover:bg-gray-500 text-white"
                                >
                                  <Plus className="w-4 h-4" />
                                </button>
                              </div>

                              <div className="flex items-center space-x-3">
                                {item.status === 'preparing' && (
                                  <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 text-sm rounded-full">
                                    Preparando
                                  </span>
                                )}

                                {item.status === 'ready' && (
                                  <span className="px-3 py-1 bg-green-500/20 text-green-400 text-sm rounded-full flex items-center">
                                    <Check className="w-3 h-3 mr-1" />
                                    Listo
                                  </span>
                                )}

                                <button
                                  onClick={() => order && removeItemFromOrder(order.id, item.id)}
                                  className="text-red-400 hover:text-red-300 p-1"
                                >
                                  <Trash2 className="w-5 h-5" />
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  )}
                </div>

                {/* Totals and Actions */}
                <div className="border-t border-gray-700 p-6 bg-gray-900/50">
                  <div className="space-y-2 mb-6 text-white">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Subtotal:</span>
                      <span className="font-bold">${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">IVA (16%):</span>
                      <span>${tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Propina (10%):</span>
                      <span>${tip.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-xl font-bold pt-3 border-t border-gray-700">
                      <span>Total:</span>
                      <span className="text-green-400">${total.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="flex space-x-4">
                    <Button
                      onClick={handleSendToKitchen}
                      disabled={!order || order.items.length === 0}
                      className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white py-4 font-bold"
                    >
                      <Send className="w-5 h-5 mr-2" />
                      Enviar a Cocina
                    </Button>

                    <Button
                      onClick={() => setActiveTab('split')}
                      disabled={!order || order.items.length === 0}
                      variant="outline"
                      className="flex-1 border-purple-500 text-purple-400 hover:bg-purple-500/20 py-4 font-bold"
                    >
                      <Split className="w-5 h-5 mr-2" />
                      Dividir
                    </Button>

                    <Button
                      disabled={!order || order.items.length === 0}
                      className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white py-4 font-bold"
                    >
                      <CreditCard className="w-5 h-5 mr-2" />
                      Cobrar
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'split' && order && (
            <div className="flex-1 overflow-y-auto p-6">
              <SplitBill
                orderItems={order.items}
                customerCount={customerCount}
                onClose={() => setActiveTab('order')}
              />
            </div>
          )}

          {activeTab === 'details' && (
            <div className="flex-1 overflow-y-auto p-6">
              <h3 className="text-xl font-bold text-white mb-4">Detalles de la Mesa</h3>
              <div className="space-y-4 text-gray-300">
                <div className="bg-gray-700/50 p-4 rounded-lg">
                  <p><strong>Mesa:</strong> {table.tableNumber}</p>
                  <p><strong>Área:</strong> {table.areaId}</p>
                  <p><strong>Capacidad:</strong> {table.capacity} personas</p>
                  <p><strong>Estado:</strong> {table.status}</p>
                </div>
                {order && (
                  <div className="bg-gray-700/50 p-4 rounded-lg">
                    <p><strong>Orden:</strong> #{order.orderNumber}</p>
                    <p><strong>Comensales:</strong> {order.customerCount}</p>
                    <p><strong>Mesero:</strong> {order.waiterName}</p>
                    <p><strong>Abierta:</strong> {new Date(order.openedAt).toLocaleString()}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="flex-1 overflow-y-auto p-6">
              <h3 className="text-xl font-bold text-white mb-4">Historial de la Mesa</h3>
              <p className="text-gray-400">Historial de órdenes anteriores...</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default TableModal;
