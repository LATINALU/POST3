'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  Banknote,
  QrCode,
  Percent,
  User,
  ShoppingCart,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCartStore } from '@/store/cart-store';
import { useInventoryStore } from '@/store/inventory-store';
import { formatCurrency, cn } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function POSPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const { products, categories } = useInventoryStore();
  const { items, addItem, removeItem, updateQuantity, clearCart, getTotal, getItemCount } =
    useCartStore();

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.barcode?.includes(searchTerm);
      const matchesCategory = selectedCategory
        ? product.categoryId === selectedCategory
        : true;
      return matchesSearch && matchesCategory && product.isActive;
    });
  }, [products, searchTerm, selectedCategory]);

  const subtotal = getTotal();
  const tax = subtotal * 0.16;
  const total = subtotal + tax;

  const handleAddProduct = (product: typeof products[0]) => {
    if (product.stock <= 0) {
      toast.error('Producto sin stock');
      return;
    }
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      sku: product.sku,
      image: product.image,
    });
    toast.success(`${product.name} agregado`);
  };

  const handleCheckout = (method: 'cash' | 'card' | 'qr') => {
    if (items.length === 0) {
      toast.error('El carrito está vacío');
      return;
    }
    toast.success(`Venta completada - ${method === 'cash' ? 'Efectivo' : method === 'card' ? 'Tarjeta' : 'QR'}`);
    clearCart();
  };

  return (
    <div className="flex h-full">
      <div className="flex-1 flex flex-col p-4">
        <div className="flex items-center gap-4 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar producto o escanear código..."
              className="pl-10 h-11"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
            />
          </div>
        </div>

        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
          <Button
            variant={selectedCategory === null ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedCategory(null)}
          >
            Todos
          </Button>
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(category.id)}
              className="whitespace-nowrap"
            >
              {category.icon} {category.name}
            </Button>
          ))}
        </div>

        <ScrollArea className="flex-1">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product) => (
                <motion.div
                  key={product.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Card
                    className={cn(
                      'cursor-pointer transition-shadow hover:shadow-md',
                      product.stock <= 0 && 'opacity-50'
                    )}
                    onClick={() => handleAddProduct(product)}
                  >
                    <CardContent className="p-3">
                      <div className="aspect-square bg-muted rounded-lg mb-2 flex items-center justify-center text-4xl">
                        {categories.find((c) => c.id === product.categoryId)?.icon || '📦'}
                      </div>
                      <h3 className="font-medium text-sm truncate">{product.name}</h3>
                      <p className="text-xs text-muted-foreground">{product.sku}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="font-bold text-primary">
                          {formatCurrency(product.price)}
                        </span>
                        <Badge
                          variant={product.stock > product.minStock ? 'secondary' : 'destructive'}
                          className="text-xs"
                        >
                          {product.stock}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </ScrollArea>
      </div>

      <div className="w-96 border-l bg-card flex flex-col">
        <div className="p-4 border-b">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Carrito
            </h2>
            <Badge>{getItemCount()} productos</Badge>
          </div>
        </div>

        <ScrollArea className="flex-1 p-4">
          {items.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <ShoppingCart className="h-16 w-16 mx-auto mb-4 opacity-30" />
              <p>Carrito vacío</p>
              <p className="text-sm">Agrega productos para comenzar</p>
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence>
                {items.map((item) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="flex items-center gap-3 p-3 rounded-lg bg-muted/50"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{item.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatCurrency(item.price)} c/u
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                    <p className="font-bold w-20 text-right">
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive"
                      onClick={() => removeItem(item.productId)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </ScrollArea>

        <div className="p-4 border-t space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">IVA (16%)</span>
              <span>{formatCurrency(tax)}</span>
            </div>
            <Separator />
            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span className="text-primary">{formatCurrency(total)}</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <Button
              variant="outline"
              className="flex-col h-auto py-3"
              onClick={() => handleCheckout('cash')}
            >
              <Banknote className="h-5 w-5 mb-1" />
              <span className="text-xs">Efectivo</span>
            </Button>
            <Button
              variant="outline"
              className="flex-col h-auto py-3"
              onClick={() => handleCheckout('card')}
            >
              <CreditCard className="h-5 w-5 mb-1" />
              <span className="text-xs">Tarjeta</span>
            </Button>
            <Button
              variant="outline"
              className="flex-col h-auto py-3"
              onClick={() => handleCheckout('qr')}
            >
              <QrCode className="h-5 w-5 mb-1" />
              <span className="text-xs">QR</span>
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" className="gap-2">
              <Percent className="h-4 w-4" />
              Descuento
            </Button>
            <Button variant="outline" className="gap-2">
              <User className="h-4 w-4" />
              Cliente
            </Button>
          </div>

          <Button
            className="w-full h-12 text-lg bg-gradient-to-r from-blue-600 to-indigo-600"
            onClick={() => handleCheckout('cash')}
            disabled={items.length === 0}
          >
            Cobrar {formatCurrency(total)}
          </Button>

          {items.length > 0 && (
            <Button
              variant="ghost"
              className="w-full text-destructive"
              onClick={clearCart}
            >
              Cancelar Venta
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
