'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Users,
  Clock,
  Plus,
  Minus,
  Trash2,
  Send,
  X,
  ChefHat,
  MessageSquare,
  Check,
  AlertCircle,
  Search,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  useRestaurantStore,
  MenuItem,
  OrderItem,
  ProductModifier,
  OrderItemModification,
} from '@/store/restaurant-store';
import { formatCurrency } from '@/lib/utils';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

function ModifiersDialog({
  open,
  onClose,
  product,
  onAddItem,
}: {
  open: boolean;
  onClose: () => void;
  product: MenuItem | null;
  onAddItem: (item: Omit<OrderItem, 'id' | 'orderedAt' | 'status'>) => void;
}) {
  const [quantity, setQuantity] = useState(1);
  const [selectedModifiers, setSelectedModifiers] = useState<Record<string, OrderItemModification>>({});
  const [specialInstructions, setSpecialInstructions] = useState('');

  useEffect(() => {
    if (product) {
      setQuantity(1);
      setSelectedModifiers({});
      setSpecialInstructions('');
      
      // Set defaults
      product.modifiers.forEach(mod => {
        const defaultOption = mod.options.find(o => o.isDefault);
        if (defaultOption) {
          setSelectedModifiers(prev => ({
            ...prev,
            [mod.id]: {
              modifierId: mod.id,
              modifierName: mod.name,
              optionId: defaultOption.id,
              optionName: defaultOption.name,
              priceAdjustment: defaultOption.priceAdjustment,
            },
          }));
        }
      });
    }
  }, [product]);

  if (!product) return null;

  const calculateTotalPrice = () => {
    let price = product.price;
    Object.values(selectedModifiers).forEach(mod => {
      price += mod.priceAdjustment;
    });
    return price * quantity;
  };

  const handleSelectOption = (modifier: ProductModifier, optionId: string) => {
    const option = modifier.options.find(o => o.id === optionId);
    if (option) {
      setSelectedModifiers(prev => ({
        ...prev,
        [modifier.id]: {
          modifierId: modifier.id,
          modifierName: modifier.name,
          optionId: option.id,
          optionName: option.name,
          priceAdjustment: option.priceAdjustment,
        },
      }));
    }
  };

  const handleAdd = () => {
    const modifications = Object.values(selectedModifiers);
    let unitPrice = product.price;
    modifications.forEach(mod => {
      unitPrice += mod.priceAdjustment;
    });

    onAddItem({
      productId: product.id,
      productName: product.name,
      productCategory: product.categoryId,
      quantity,
      unitPrice,
      modifications,
      specialInstructions: specialInstructions || undefined,
      preparationZone: product.preparationZone,
    });

    onClose();
  };

  const canAdd = product.modifiers
    .filter(m => m.isRequired)
    .every(m => selectedModifiers[m.id]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{product.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Quantity */}
          <div>
            <label className="block text-sm font-medium mb-2">Cantidad</label>
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
              >
                <Minus className="w-4 h-4" />
              </Button>
              <span className="text-2xl font-bold w-12 text-center">{quantity}</span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(quantity + 1)}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Modifiers */}
          {product.modifiers.map((modifier) => (
            <div key={modifier.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-medium">{modifier.name}</label>
                {modifier.isRequired && (
                  <Badge variant="destructive" className="text-xs">Requerido</Badge>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {modifier.options.map((option) => {
                  const isSelected = selectedModifiers[modifier.id]?.optionId === option.id;
                  return (
                    <button
                      key={option.id}
                      onClick={() => handleSelectOption(modifier, option.id)}
                      className={`p-3 rounded-lg border-2 text-left transition-all ${
                        isSelected
                          ? 'border-primary bg-primary/5'
                          : 'border-muted hover:border-muted-foreground/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{option.name}</span>
                        {isSelected && <Check className="w-4 h-4 text-primary" />}
                      </div>
                      {option.priceAdjustment !== 0 && (
                        <span className={`text-sm ${option.priceAdjustment > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {option.priceAdjustment > 0 ? '+' : ''}{formatCurrency(option.priceAdjustment)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Special Instructions */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Instrucciones Especiales
            </label>
            <Textarea
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder="Ej: Sin sal, bien cocido, extra queso..."
              rows={3}
            />
          </div>

          {/* Total */}
          <div className="pt-4 border-t">
            <div className="flex items-center justify-between text-lg">
              <span className="font-medium">Total:</span>
              <span className="font-bold text-green-600">
                {formatCurrency(calculateTotalPrice())}
              </span>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleAdd} disabled={!canAdd}>
            Agregar a la Orden
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function OrderPage() {
  const router = useRouter();
  const {
    tables,
    menuCategories,
    menuItems,
    selectedTable,
    activeOrder,
    selectTable,
    setActiveOrder,
    getOrderByTable,
    addItemToOrder,
    updateItemQuantity,
    removeItemFromOrder,
    sendToKitchen,
  } = useRestaurantStore();

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModifiersDialog, setShowModifiersDialog] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<MenuItem | null>(null);

  // Get occupied tables with active orders
  const occupiedTables = tables.filter(t => t.status === 'occupied');

  // Set first occupied table if none selected
  useEffect(() => {
    if (!selectedTable && occupiedTables.length > 0) {
      const table = occupiedTables[0];
      selectTable(table);
      const order = getOrderByTable(table.id);
      if (order) setActiveOrder(order);
    }
  }, []);

  // Update active order when table changes
  useEffect(() => {
    if (selectedTable) {
      const order = getOrderByTable(selectedTable.id);
      if (order) setActiveOrder(order);
    }
  }, [selectedTable]);

  const filteredProducts = menuItems.filter(item => {
    if (!item.isAvailable) return false;
    if (selectedCategory && item.categoryId !== selectedCategory) return false;
    if (searchTerm && !item.name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const handleProductClick = (product: MenuItem) => {
    if (product.modifiers.length > 0) {
      setSelectedProduct(product);
      setShowModifiersDialog(true);
    } else {
      // Add directly without modifiers
      if (activeOrder) {
        addItemToOrder(activeOrder.id, {
          productId: product.id,
          productName: product.name,
          productCategory: product.categoryId,
          quantity: 1,
          unitPrice: product.price,
          modifications: [],
          preparationZone: product.preparationZone,
        });
      }
    }
  };

  const handleAddItemWithModifiers = (item: Omit<OrderItem, 'id' | 'orderedAt' | 'status'>) => {
    if (activeOrder) {
      addItemToOrder(activeOrder.id, item);
    }
  };

  const handleSendToKitchen = () => {
    if (activeOrder) {
      sendToKitchen(activeOrder.id);
    }
  };

  const handleTableSelect = (tableId: string) => {
    const table = tables.find(t => t.id === tableId);
    if (table) {
      selectTable(table);
      const order = getOrderByTable(table.id);
      if (order) setActiveOrder(order);
    }
  };

  const timeElapsed = activeOrder?.openedAt
    ? Math.floor((Date.now() - new Date(activeOrder.openedAt).getTime()) / 60000)
    : 0;

  const pendingItems = activeOrder?.items.filter(i => i.status === 'ordered').length || 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-4">
            <Link href="/restaurant/v2">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold">Toma de Ordenes</h1>
              <p className="text-sm text-muted-foreground">
                {selectedTable ? `Mesa ${selectedTable.tableNumber}` : 'Selecciona una mesa'}
              </p>
            </div>
          </div>

          {/* Table Selector */}
          <div className="flex items-center gap-2">
            {occupiedTables.map((table) => (
              <Button
                key={table.id}
                variant={selectedTable?.id === table.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleTableSelect(table.id)}
              >
                Mesa {table.tableNumber}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex h-[calc(100vh-73px)]">
        {/* Menu Panel */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Categories */}
          <div className="bg-white border-b p-2 flex gap-2 overflow-x-auto">
            <Button
              variant={selectedCategory === null ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(null)}
            >
              Todos
            </Button>
            {menuCategories
              .filter(c => c.isActive)
              .sort((a, b) => a.sortOrder - b.sortOrder)
              .map((category) => (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory(category.id)}
                  className="gap-1 whitespace-nowrap"
                >
                  <span>{category.icon}</span>
                  {category.name}
                </Button>
              ))}
          </div>

          {/* Search */}
          <div className="p-4 bg-white border-b">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar producto..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Products Grid */}
          <div className="flex-1 overflow-y-auto p-4">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {filteredProducts.map((product) => {
                const category = menuCategories.find(c => c.id === product.categoryId);
                return (
                  <motion.div
                    key={product.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleProductClick(product)}
                    className="bg-white rounded-xl border p-4 cursor-pointer hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span className="text-2xl">{category?.icon}</span>
                      {product.modifiers?.length > 0 && (
                        <Badge variant="secondary" className="text-xs">
                          Personalizable
                        </Badge>
                      )}
                    </div>
                    <h3 className="font-medium mb-1 line-clamp-2">{product.name}</h3>
                    {product.description && (
                      <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                        {product.description}
                      </p>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-green-600">
                        {formatCurrency(product.price)}
                      </span>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {product.preparationTime}min
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Order Panel */}
        <div className="w-96 bg-white border-l flex flex-col">
          {/* Order Header */}
          <div className="p-4 border-b">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-bold">
                {selectedTable ? `Mesa ${selectedTable.tableNumber}` : 'Sin Mesa'}
              </h2>
              {activeOrder && (
                <Badge variant="outline">
                  #{activeOrder.orderNumber}
                </Badge>
              )}
            </div>
            {activeOrder && (
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  {activeOrder.customerCount} personas
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {timeElapsed} min
                </span>
              </div>
            )}
          </div>

          {/* Order Items */}
          <div className="flex-1 overflow-y-auto p-4">
            {!activeOrder || activeOrder.items.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <ChefHat className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No hay items en la orden</p>
                <p className="text-sm">Selecciona productos del menu</p>
              </div>
            ) : (
              <div className="space-y-3">
                <AnimatePresence>
                  {activeOrder.items.map((item) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className={`p-3 rounded-lg border ${
                        item.status === 'ordered' ? 'bg-amber-50 border-amber-200' :
                        item.status === 'preparing' ? 'bg-blue-50 border-blue-200' :
                        item.status === 'ready' ? 'bg-green-50 border-green-200' :
                        'bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <p className="font-medium">{item.productName}</p>
                          {item.modifications.length > 0 && (
                            <div className="text-xs text-muted-foreground mt-1">
                              {item.modifications.map(m => m.optionName).join(', ')}
                            </div>
                          )}
                          {item.specialInstructions && (
                            <div className="text-xs text-amber-600 mt-1 flex items-center gap-1">
                              <MessageSquare className="w-3 h-3" />
                              {item.specialInstructions}
                            </div>
                          )}
                        </div>
                        <Badge
                          variant={
                            item.status === 'ordered' ? 'secondary' :
                            item.status === 'preparing' ? 'default' :
                            item.status === 'ready' ? 'default' : 'outline'
                          }
                          className="text-xs"
                        >
                          {item.status === 'ordered' ? 'Pendiente' :
                           item.status === 'preparing' ? 'Preparando' :
                           item.status === 'ready' ? 'Listo' :
                           item.status === 'served' ? 'Servido' : item.status}
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => updateItemQuantity(activeOrder.id, item.id, item.quantity - 1)}
                            disabled={item.status !== 'ordered'}
                          >
                            <Minus className="w-3 h-3" />
                          </Button>
                          <span className="font-medium w-6 text-center">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => updateItemQuantity(activeOrder.id, item.id, item.quantity + 1)}
                            disabled={item.status !== 'ordered'}
                          >
                            <Plus className="w-3 h-3" />
                          </Button>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold">
                            {formatCurrency(item.unitPrice * item.quantity)}
                          </span>
                          {item.status === 'ordered' && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-red-500 hover:text-red-600"
                              onClick={() => removeItemFromOrder(activeOrder.id, item.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Order Summary */}
          {activeOrder && activeOrder.items.length > 0 && (
            <div className="p-4 border-t bg-gray-50">
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span>Subtotal:</span>
                  <span>{formatCurrency(activeOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>IVA (16%):</span>
                  <span>{formatCurrency(activeOrder.taxAmount)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg pt-2 border-t">
                  <span>Total:</span>
                  <span className="text-green-600">{formatCurrency(activeOrder.totalAmount)}</span>
                </div>
              </div>

              <div className="space-y-2">
                <Button
                  className="w-full gap-2"
                  onClick={handleSendToKitchen}
                  disabled={pendingItems === 0}
                >
                  <Send className="w-4 h-4" />
                  Enviar a Cocina ({pendingItems})
                </Button>
                <Link href={`/restaurant/v2/billing?table=${selectedTable?.id}`} className="block">
                  <Button variant="outline" className="w-full">
                    Ir a Cobrar
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modifiers Dialog */}
      <ModifiersDialog
        open={showModifiersDialog}
        onClose={() => {
          setShowModifiersDialog(false);
          setSelectedProduct(null);
        }}
        product={selectedProduct}
        onAddItem={handleAddItemWithModifiers}
      />
    </div>
  );
}
