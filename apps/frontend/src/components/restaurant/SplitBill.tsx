'use client';

import { useState, useEffect } from 'react';
import { CheckCircle, Split, GripVertical } from 'lucide-react';
import { cn } from '@/lib/utils';
import { OrderItem } from '@/store/restaurant-store';
import { Button } from '@/components/ui/button';

interface SplitBillProps {
  orderItems: OrderItem[];
  customerCount: number;
  onClose: () => void;
}

interface SplitPerson {
  id: number;
  name: string;
  items: OrderItem[];
}

export function SplitBill({ orderItems, customerCount, onClose }: SplitBillProps) {
  const [splits, setSplits] = useState<SplitPerson[]>([]);
  const [splitMethod, setSplitMethod] = useState<'equal' | 'items' | 'custom' | 'percentage'>('equal');
  const [draggingItem, setDraggingItem] = useState<OrderItem | null>(null);

  useEffect(() => {
    // Initialize splits based on customer count
    const initialSplits = Array.from({ length: customerCount }, (_, i) => ({
      id: i + 1,
      name: `Persona ${i + 1}`,
      items: [] as OrderItem[],
    }));
    setSplits(initialSplits);
  }, [customerCount]);

  useEffect(() => {
    if (splitMethod === 'equal') {
      splitEqually();
    }
  }, [splitMethod, orderItems]);

  const splitEqually = () => {
    const itemsPerSplit = Math.ceil(orderItems.length / customerCount);
    const newSplits = splits.map((split, index) => {
      const startIndex = index * itemsPerSplit;
      const endIndex = Math.min(startIndex + itemsPerSplit, orderItems.length);
      return {
        ...split,
        items: orderItems.slice(startIndex, endIndex),
      };
    });
    setSplits(newSplits);
  };

  const handleDragStart = (item: OrderItem) => {
    setDraggingItem(item);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (splitId: number) => {
    if (!draggingItem) return;

    setSplits(prev => {
      // Remove from all splits
      const updated = prev.map(split => ({
        ...split,
        items: split.items.filter(i => i.id !== draggingItem.id),
      }));

      // Add to target split
      const targetIndex = updated.findIndex(s => s.id === splitId);
      if (targetIndex !== -1) {
        updated[targetIndex].items.push(draggingItem);
      }

      return updated;
    });

    setDraggingItem(null);
  };

  const calculateSplitTotal = (items: OrderItem[]) => {
    return items.reduce((total, item) => total + (item.quantity * item.unitPrice), 0);
  };

  const calculateTotals = () => {
    const subtotal = orderItems.reduce((total, item) => total + (item.quantity * item.unitPrice), 0);
    const tax = subtotal * 0.16;
    const tip = subtotal * 0.10;
    const total = subtotal + tax + tip;
    return { subtotal, tax, tip, total };
  };

  const totals = calculateTotals();

  const unassignedItems = orderItems.filter(
    item => !splits.some(split => split.items.some(i => i.id === item.id))
  );

  return (
    <div className="space-y-6">
      {/* Split Method Selection */}
      <div className="bg-gray-700/50 rounded-lg p-4">
        <h4 className="font-bold text-white mb-3">Método de División</h4>
        <div className="flex flex-wrap gap-2">
          {(['equal', 'items', 'custom', 'percentage'] as const).map((method) => (
            <button
              key={method}
              onClick={() => setSplitMethod(method)}
              className={cn(
                'px-4 py-2 rounded-lg transition-colors',
                splitMethod === method
                  ? 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white'
                  : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
              )}
            >
              {method === 'equal' && 'Equitativo'}
              {method === 'items' && 'Por Ítems'}
              {method === 'custom' && 'Personalizado'}
              {method === 'percentage' && 'Por Porcentaje'}
            </button>
          ))}
        </div>
      </div>

      {/* Split Work Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Unassigned Items */}
        <div className="bg-gray-700/30 rounded-xl p-4">
          <h4 className="font-bold text-white mb-4">Ítems por Dividir</h4>
          <div
            className="space-y-2 min-h-[200px]"
            onDragOver={handleDragOver}
          >
            {unassignedItems.map((item) => (
              <div
                key={item.id}
                draggable
                onDragStart={() => handleDragStart(item)}
                className="bg-gray-700 p-3 rounded-lg cursor-move hover:bg-gray-600 flex items-center"
              >
                <GripVertical className="w-4 h-4 text-gray-500 mr-2" />
                <div className="flex-1">
                  <div className="font-medium text-white">{item.productName}</div>
                  <div className="text-sm text-gray-400">
                    {item.quantity} × ${item.unitPrice.toFixed(2)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-white">
                    ${(item.quantity * item.unitPrice).toFixed(2)}
                  </div>
                </div>
              </div>
            ))}

            {unassignedItems.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <CheckCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Todos los ítems asignados</p>
              </div>
            )}
          </div>
        </div>

        {/* Split Containers */}
        <div className="space-y-4">
          {splits.map((split) => (
            <div
              key={split.id}
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(split.id)}
              className={cn(
                'bg-gray-800/50 border-2 border-dashed rounded-xl p-4 min-h-[120px] transition-colors',
                draggingItem
                  ? 'border-purple-500 bg-purple-900/20'
                  : 'border-gray-700 hover:border-gray-600'
              )}
            >
              <div className="flex justify-between items-center mb-3">
                <input
                  type="text"
                  value={split.name}
                  onChange={(e) => {
                    setSplits(prev =>
                      prev.map(s => s.id === split.id ? { ...s, name: e.target.value } : s)
                    );
                  }}
                  className="bg-transparent text-lg font-bold text-white border-b border-gray-600 focus:border-purple-500 focus:outline-none"
                />

                <div className="text-right">
                  <div className="text-xl font-bold text-green-400">
                    ${calculateSplitTotal(split.items).toFixed(2)}
                  </div>
                  <div className="text-sm text-gray-400">
                    {split.items.length} ítems
                  </div>
                </div>
              </div>

              <div className="space-y-2 max-h-32 overflow-y-auto">
                {split.items.map((item) => (
                  <div
                    key={item.id}
                    className="bg-gray-700/50 p-2 rounded-lg flex justify-between items-center text-sm"
                  >
                    <div className="text-white">
                      {item.productName}
                      <span className="text-gray-400 ml-2">
                        {item.quantity} × ${item.unitPrice.toFixed(2)}
                      </span>
                    </div>
                    <div className="font-medium text-white">
                      ${(item.quantity * item.unitPrice).toFixed(2)}
                    </div>
                  </div>
                ))}

                {split.items.length === 0 && (
                  <div className="text-center py-4 text-gray-500 text-sm">
                    Arrastra ítems aquí
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Summary */}
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-xl p-6">
        <h4 className="font-bold text-lg text-white mb-4">Resumen de Divisiones</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {splits.map((split) => {
            const splitTotal = calculateSplitTotal(split.items);
            const percentage = totals.subtotal > 0 ? (splitTotal / totals.subtotal) * 100 : 0;

            return (
              <div key={split.id} className="bg-gray-700/50 p-4 rounded-lg">
                <div className="font-bold text-white mb-2">{split.name}</div>
                <div className="text-2xl font-bold text-green-400 mb-1">
                  ${splitTotal.toFixed(2)}
                </div>
                <div className="text-sm text-gray-400">
                  {split.items.length} ítems • {percentage.toFixed(1)}%
                </div>
                <div className="text-xs text-gray-500 mt-2">
                  + IVA: ${(splitTotal * 0.16).toFixed(2)}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-between items-center pt-6 border-t border-gray-700">
        <div>
          <div className="text-2xl font-bold text-white">
            Total: ${totals.total.toFixed(2)}
          </div>
          <div className="text-sm text-gray-400">
            {orderItems.length} ítems en {customerCount} cuentas
          </div>
        </div>

        <div className="flex space-x-3">
          <Button
            variant="outline"
            onClick={onClose}
            className="border-gray-600 text-gray-300 hover:bg-gray-700"
          >
            Cancelar
          </Button>

          <Button
            className="bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white font-bold"
          >
            <Split className="w-5 h-5 mr-2" />
            Confirmar División
          </Button>
        </div>
      </div>
    </div>
  );
}

export default SplitBill;
