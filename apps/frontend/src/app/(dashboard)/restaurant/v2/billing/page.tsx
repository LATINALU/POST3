'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  CreditCard,
  Banknote,
  Smartphone,
  ArrowLeftRight,
  Users,
  Clock,
  Split,
  Check,
  Percent,
  Receipt,
  Printer,
  CheckCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import {
  useRestaurantStore,
  RestaurantOrder,
  RestaurantTable,
  PaymentMethod,
} from '@/store/restaurant-store';
import { formatCurrency } from '@/lib/utils';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

const paymentMethods: { method: PaymentMethod; label: string; icon: React.ReactNode }[] = [
  { method: 'cash', label: 'Efectivo', icon: <Banknote className="w-6 h-6" /> },
  { method: 'card', label: 'Tarjeta', icon: <CreditCard className="w-6 h-6" /> },
  { method: 'transfer', label: 'Transferencia', icon: <ArrowLeftRight className="w-6 h-6" /> },
  { method: 'digital', label: 'Digital', icon: <Smartphone className="w-6 h-6" /> },
];

const tipPresets = [0, 10, 15, 20];

function TableBillingCard({
  table,
  order,
  isSelected,
  onSelect,
}: {
  table: RestaurantTable;
  order: RestaurantOrder;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const timeElapsed = Math.floor((Date.now() - new Date(order.openedAt).getTime()) / 60000);

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onSelect}
      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
        isSelected
          ? 'border-primary bg-primary/5 shadow-lg'
          : 'border-muted hover:border-muted-foreground/50'
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="font-bold text-lg">Mesa {table.tableNumber}</div>
          <div className="text-sm text-muted-foreground">
            {order.customerCount} personas • {timeElapsed} min
          </div>
        </div>
        <div className="text-right">
          <div className="text-xl font-bold text-green-600">
            {formatCurrency(order.totalAmount)}
          </div>
          <div className="text-xs text-muted-foreground">
            {order.items.length} items
          </div>
        </div>
      </div>

      <div className="space-y-1 text-sm">
        {order.items.slice(0, 3).map((item) => (
          <div key={item.id} className="flex justify-between text-muted-foreground">
            <span className="truncate">{item.quantity}× {item.productName}</span>
            <span>{formatCurrency(item.unitPrice * item.quantity)}</span>
          </div>
        ))}
        {order.items.length > 3 && (
          <div className="text-muted-foreground text-xs">
            +{order.items.length - 3} más...
          </div>
        )}
      </div>
    </motion.div>
  );
}

function SplitBillDialog({
  open,
  onClose,
  order,
  onSplit,
}: {
  open: boolean;
  onClose: () => void;
  order: RestaurantOrder | null;
  onSplit: (count: number) => void;
}) {
  const [splitCount, setSplitCount] = useState(2);

  if (!order) return null;

  const perPerson = order.totalAmount / splitCount;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Dividir Cuenta</DialogTitle>
        </DialogHeader>
        <div className="space-y-6 py-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Numero de Cuentas
            </label>
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setSplitCount(Math.max(2, splitCount - 1))}
              >
                -
              </Button>
              <span className="text-3xl font-bold w-16 text-center">{splitCount}</span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setSplitCount(Math.min(order.customerCount, splitCount + 1))}
              >
                +
              </Button>
            </div>
          </div>

          <div className="p-4 bg-muted rounded-lg space-y-2">
            <div className="flex justify-between">
              <span>Total de la cuenta:</span>
              <span className="font-bold">{formatCurrency(order.totalAmount)}</span>
            </div>
            <div className="flex justify-between text-lg">
              <span>Por persona:</span>
              <span className="font-bold text-green-600">{formatCurrency(perPerson)}</span>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={() => onSplit(splitCount)}>
            Dividir en {splitCount} cuentas
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PaymentSuccessDialog({
  open,
  onClose,
  order,
  change,
}: {
  open: boolean;
  onClose: () => void;
  order: RestaurantOrder | null;
  change: number;
}) {
  if (!order) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="text-center">
        <div className="py-6">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold mb-2">¡Pago Exitoso!</h2>
          <p className="text-muted-foreground mb-6">
            Mesa {order.tableNumber} cerrada correctamente
          </p>

          {change > 0 && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg mb-6">
              <div className="text-sm text-amber-600 mb-1">Cambio a entregar:</div>
              <div className="text-3xl font-bold text-amber-700">
                {formatCurrency(change)}
              </div>
            </div>
          )}

          <div className="space-y-2 text-left p-4 bg-muted rounded-lg">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>IVA:</span>
              <span>{formatCurrency(order.taxAmount)}</span>
            </div>
            {order.tipAmount > 0 && (
              <div className="flex justify-between">
                <span>Propina:</span>
                <span>{formatCurrency(order.tipAmount)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold pt-2 border-t">
              <span>Total:</span>
              <span>{formatCurrency(order.totalAmount)}</span>
            </div>
          </div>
        </div>
        <DialogFooter className="flex-col gap-2">
          <Button className="w-full gap-2">
            <Printer className="w-4 h-4" />
            Imprimir Ticket
          </Button>
          <Button variant="outline" className="w-full" onClick={onClose}>
            Cerrar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function BillingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tableIdParam = searchParams.get('table');

  const {
    tables,
    orders,
    getOrderByTable,
    updateOrderTip,
    applyDiscount,
    splitBill,
    closeOrder,
  } = useRestaurantStore();

  const [selectedTableId, setSelectedTableId] = useState<string | null>(tableIdParam);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod>('cash');
  const [tipPercentage, setTipPercentage] = useState(10);
  const [customTip, setCustomTip] = useState('');
  const [cashReceived, setCashReceived] = useState('');
  const [discountAmount, setDiscountAmount] = useState('');
  const [showSplitDialog, setShowSplitDialog] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [lastChange, setLastChange] = useState(0);
  const [lastOrder, setLastOrder] = useState<RestaurantOrder | null>(null);

  // Get occupied tables with orders
  const occupiedTables = tables.filter(t => t.status === 'occupied');
  const tablesWithOrders = occupiedTables.map(table => ({
    table,
    order: getOrderByTable(table.id) || null,
  })).filter((t): t is { table: RestaurantTable; order: RestaurantOrder } => t.order !== null);

  const selectedTable = selectedTableId ? tables.find(t => t.id === selectedTableId) : null;
  const selectedOrder = selectedTableId ? getOrderByTable(selectedTableId) : null;

  // Calculate tip
  const tipAmount = customTip 
    ? parseFloat(customTip) || 0 
    : selectedOrder ? (selectedOrder.subtotal * tipPercentage / 100) : 0;

  // Calculate total with tip
  const totalWithTip = selectedOrder 
    ? selectedOrder.subtotal - (parseFloat(discountAmount) || 0) + selectedOrder.taxAmount + tipAmount
    : 0;

  // Calculate change
  const cashReceivedNum = parseFloat(cashReceived) || 0;
  const change = selectedPaymentMethod === 'cash' ? Math.max(0, cashReceivedNum - totalWithTip) : 0;

  const handleUpdateTip = () => {
    if (selectedOrder) {
      updateOrderTip(selectedOrder.id, tipAmount);
    }
  };

  const handleApplyDiscount = () => {
    if (selectedOrder && discountAmount) {
      applyDiscount(selectedOrder.id, parseFloat(discountAmount) || 0);
    }
  };

  const handleSplitBill = (count: number) => {
    if (selectedOrder) {
      splitBill(selectedOrder.id, count);
      setShowSplitDialog(false);
      toast.success(`Cuenta dividida en ${count} partes`);
    }
  };

  const handleProcessPayment = () => {
    if (!selectedOrder) return;

    if (selectedPaymentMethod === 'cash' && cashReceivedNum < totalWithTip) {
      toast.error('El monto recibido es menor al total');
      return;
    }

    // Update tip before closing
    if (tipAmount !== selectedOrder.tipAmount) {
      updateOrderTip(selectedOrder.id, tipAmount);
    }

    // Store order info before closing
    setLastOrder({ ...selectedOrder, tipAmount, totalAmount: totalWithTip });
    setLastChange(change);

    // Close the order
    closeOrder(selectedOrder.id, selectedPaymentMethod);
    
    // Show success
    setShowSuccessDialog(true);
  };

  const handleSuccessClose = () => {
    setShowSuccessDialog(false);
    setSelectedTableId(null);
    setLastOrder(null);
    setLastChange(0);
    setCashReceived('');
    setCustomTip('');
    setDiscountAmount('');
    
    // If no more tables, redirect
    if (tablesWithOrders.length <= 1) {
      router.push('/restaurant/v2');
    }
  };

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
              <h1 className="text-xl font-bold">Cobranza</h1>
              <p className="text-sm text-muted-foreground">
                {tablesWithOrders.length} mesas pendientes de pago
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex h-[calc(100vh-73px)]">
        {/* Tables List */}
        <div className="w-80 bg-white border-r p-4 overflow-y-auto">
          <h2 className="font-bold mb-4">Mesas para Cobrar</h2>

          {tablesWithOrders.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <CheckCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No hay mesas pendientes</p>
            </div>
          ) : (
            <div className="space-y-3">
              {tablesWithOrders.map(({ table, order }) => (
                <TableBillingCard
                  key={table.id}
                  table={table}
                  order={order!}
                  isSelected={selectedTableId === table.id}
                  onSelect={() => setSelectedTableId(table.id)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Payment Panel */}
        <div className="flex-1 p-6 overflow-y-auto">
          {!selectedOrder ? (
            <div className="text-center py-20">
              <CreditCard className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
              <h2 className="text-xl font-bold mb-2">Selecciona una mesa</h2>
              <p className="text-muted-foreground">
                Elige una mesa de la lista para procesar el pago
              </p>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto space-y-6">
              {/* Order Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Mesa {selectedTable?.tableNumber}</span>
                    <Badge>#{selectedOrder.orderNumber}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 mb-4">
                    {selectedOrder.items.map((item) => (
                      <div key={item.id} className="flex justify-between">
                        <span>
                          {item.quantity}× {item.productName}
                        </span>
                        <span className="font-medium">
                          {formatCurrency(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t space-y-2">
                    <div className="flex justify-between">
                      <span>Subtotal:</span>
                      <span>{formatCurrency(selectedOrder.subtotal)}</span>
                    </div>
                    {parseFloat(discountAmount) > 0 && (
                      <div className="flex justify-between text-red-600">
                        <span>Descuento:</span>
                        <span>-{formatCurrency(parseFloat(discountAmount))}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>IVA (16%):</span>
                      <span>{formatCurrency(selectedOrder.taxAmount)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Tip Selection */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Percent className="w-5 h-5" />
                    Propina
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2 mb-4">
                    {tipPresets.map((percent) => (
                      <Button
                        key={percent}
                        variant={tipPercentage === percent && !customTip ? 'default' : 'outline'}
                        className="flex-1"
                        onClick={() => {
                          setTipPercentage(percent);
                          setCustomTip('');
                        }}
                      >
                        {percent}%
                      </Button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      placeholder="Propina personalizada"
                      value={customTip}
                      onChange={(e) => setCustomTip(e.target.value)}
                    />
                    <Button variant="outline" onClick={() => setCustomTip('')}>
                      Limpiar
                    </Button>
                  </div>
                  <div className="mt-4 p-3 bg-muted rounded-lg flex justify-between">
                    <span>Propina:</span>
                    <span className="font-bold">{formatCurrency(tipAmount)}</span>
                  </div>
                </CardContent>
              </Card>

              {/* Discount */}
              <Card>
                <CardHeader>
                  <CardTitle>Descuento</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      placeholder="Monto del descuento"
                      value={discountAmount}
                      onChange={(e) => setDiscountAmount(e.target.value)}
                    />
                    <Button variant="outline" onClick={handleApplyDiscount}>
                      Aplicar
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Method */}
              <Card>
                <CardHeader>
                  <CardTitle>Metodo de Pago</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    {paymentMethods.map(({ method, label, icon }) => (
                      <button
                        key={method}
                        onClick={() => setSelectedPaymentMethod(method)}
                        className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
                          selectedPaymentMethod === method
                            ? 'border-primary bg-primary/5'
                            : 'border-muted hover:border-muted-foreground/50'
                        }`}
                      >
                        <div className={selectedPaymentMethod === method ? 'text-primary' : 'text-muted-foreground'}>
                          {icon}
                        </div>
                        <span className="font-medium">{label}</span>
                      </button>
                    ))}
                  </div>

                  {selectedPaymentMethod === 'cash' && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Efectivo Recibido
                        </label>
                        <Input
                          type="number"
                          placeholder="0.00"
                          value={cashReceived}
                          onChange={(e) => setCashReceived(e.target.value)}
                          className="text-xl"
                        />
                      </div>
                      {cashReceivedNum > 0 && (
                        <div className={`p-4 rounded-lg ${
                          change >= 0 ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
                        }`}>
                          <div className="text-sm mb-1">
                            {change >= 0 ? 'Cambio:' : 'Falta:'}
                          </div>
                          <div className={`text-2xl font-bold ${
                            change >= 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {formatCurrency(Math.abs(change >= 0 ? change : totalWithTip - cashReceivedNum))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Total and Actions */}
              <Card className="bg-gray-900 text-white">
                <CardContent className="pt-6">
                  <div className="text-center mb-6">
                    <div className="text-sm opacity-80 mb-1">Total a Pagar</div>
                    <div className="text-4xl font-bold">
                      {formatCurrency(totalWithTip)}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Button
                      size="lg"
                      className="w-full bg-green-500 hover:bg-green-600 text-lg h-14"
                      onClick={handleProcessPayment}
                      disabled={selectedPaymentMethod === 'cash' && cashReceivedNum < totalWithTip}
                    >
                      <Check className="w-5 h-5 mr-2" />
                      Procesar Pago
                    </Button>

                    <div className="grid grid-cols-2 gap-3">
                      <Button
                        variant="outline"
                        className="bg-white/10 border-white/20 hover:bg-white/20"
                        onClick={() => setShowSplitDialog(true)}
                      >
                        <Split className="w-4 h-4 mr-2" />
                        Dividir Cuenta
                      </Button>
                      <Button
                        variant="outline"
                        className="bg-white/10 border-white/20 hover:bg-white/20"
                      >
                        <Receipt className="w-4 h-4 mr-2" />
                        Pre-cuenta
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>

      {/* Split Bill Dialog */}
      <SplitBillDialog
        open={showSplitDialog}
        onClose={() => setShowSplitDialog(false)}
        order={selectedOrder}
        onSplit={handleSplitBill}
      />

      {/* Payment Success Dialog */}
      <PaymentSuccessDialog
        open={showSuccessDialog}
        onClose={handleSuccessClose}
        order={lastOrder}
        change={lastChange}
      />
    </div>
  );
}
