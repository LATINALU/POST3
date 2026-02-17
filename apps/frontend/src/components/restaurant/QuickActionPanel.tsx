'use client';

import {
  X,
  Plus,
  PlusCircle,
  Bell,
  Sparkles,
  Move,
  Split,
  Printer,
  Users,
  CreditCard,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { RestaurantTable } from '@/store/restaurant-store';

interface QuickActionPanelProps {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  selectedTable: RestaurantTable | null;
}

interface QuickAction {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
  action: () => void;
  requiresTable?: boolean;
}

export function QuickActionPanel({
  isOpen,
  onToggle,
  onClose,
  selectedTable,
}: QuickActionPanelProps) {
  const handleNewOrder = () => {
    console.log('Creating new order...');
    onClose();
  };

  const handleCallWaiter = () => {
    console.log('Calling waiter...');
    onClose();
  };

  const handleCleanTable = () => {
    if (selectedTable) {
      console.log('Marking table for cleaning:', selectedTable.id);
    }
    onClose();
  };

  const handleMoveTable = () => {
    if (selectedTable) {
      console.log('Moving customers from table:', selectedTable.id);
    }
    onClose();
  };

  const handleSplitTable = () => {
    if (selectedTable) {
      console.log('Splitting bill for table:', selectedTable.id);
    }
    onClose();
  };

  const handlePrintCheck = () => {
    if (selectedTable) {
      console.log('Printing check for table:', selectedTable.id);
    }
    onClose();
  };

  const actions: QuickAction[] = [
    {
      id: 'new-order',
      name: 'Nueva Orden',
      icon: <PlusCircle className="w-6 h-6" />,
      color: 'bg-green-500',
      action: handleNewOrder,
    },
    {
      id: 'call-waiter',
      name: 'Llamar Mesero',
      icon: <Bell className="w-6 h-6" />,
      color: 'bg-blue-500',
      action: handleCallWaiter,
    },
    {
      id: 'clean-table',
      name: 'Limpiar Mesa',
      icon: <Sparkles className="w-6 h-6" />,
      color: 'bg-yellow-500',
      action: handleCleanTable,
      requiresTable: true,
    },
    {
      id: 'move-table',
      name: 'Mover Clientes',
      icon: <Move className="w-6 h-6" />,
      color: 'bg-purple-500',
      action: handleMoveTable,
      requiresTable: true,
    },
    {
      id: 'split-table',
      name: 'Dividir Cuenta',
      icon: <Split className="w-6 h-6" />,
      color: 'bg-indigo-500',
      action: handleSplitTable,
      requiresTable: true,
    },
    {
      id: 'print-check',
      name: 'Imprimir Cuenta',
      icon: <Printer className="w-6 h-6" />,
      color: 'bg-red-500',
      action: handlePrintCheck,
      requiresTable: true,
    },
  ];

  return (
    <>
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          onClick={onToggle}
          className="fixed bottom-8 right-8 w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-all z-40 text-white"
        >
          <Plus className="w-8 h-8" />
        </button>
      )}

      {/* Action Panel */}
      <div
        className={cn(
          'fixed bottom-8 right-8 z-50 transition-all duration-300',
          isOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
        )}
      >
        <div className="bg-gray-800 rounded-2xl shadow-2xl p-4 min-w-[320px] border border-gray-700">
          {/* Header */}
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-white text-lg">Acciones Rápidas</h3>
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Actions Grid */}
          <div className="space-y-2">
            {actions.map((action) => {
              const isDisabled = action.requiresTable && !selectedTable;

              return (
                <button
                  key={action.id}
                  onClick={() => !isDisabled && action.action()}
                  disabled={isDisabled}
                  className={cn(
                    'w-full flex items-center space-x-3 p-3 rounded-lg transition-all text-left',
                    isDisabled
                      ? 'opacity-50 cursor-not-allowed bg-gray-700/30'
                      : 'hover:bg-gray-700 cursor-pointer'
                  )}
                >
                  <div className={cn('p-2 rounded-lg text-white', action.color)}>
                    {action.icon}
                  </div>
                  <div>
                    <span className="font-medium text-white">{action.name}</span>
                    {isDisabled && (
                      <p className="text-xs text-gray-500">Selecciona una mesa</p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Table Info */}
          {selectedTable && (
            <div className="mt-4 pt-4 border-t border-gray-700">
              <p className="text-sm text-gray-400 mb-2">Mesa seleccionada:</p>
              <div className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={cn(
                    'w-10 h-10 rounded-lg flex items-center justify-center',
                    selectedTable.status === 'available' ? 'bg-green-500/20' :
                    selectedTable.status === 'occupied' ? 'bg-red-500/20' :
                    selectedTable.status === 'reserved' ? 'bg-yellow-500/20' : 'bg-blue-500/20'
                  )}>
                    <Users className={cn(
                      'w-5 h-5',
                      selectedTable.status === 'available' ? 'text-green-400' :
                      selectedTable.status === 'occupied' ? 'text-red-400' :
                      selectedTable.status === 'reserved' ? 'text-yellow-400' : 'text-blue-400'
                    )} />
                  </div>
                  <div>
                    <div className="font-bold text-white">Mesa {selectedTable.tableNumber}</div>
                    <div className="text-sm text-gray-400">{selectedTable.areaId}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-400">Capacidad</div>
                  <div className="font-bold text-white">{selectedTable.capacity}p</div>
                </div>
              </div>
            </div>
          )}

          {/* Quick Access Row */}
          <div className="mt-4 pt-4 border-t border-gray-700">
            <div className="flex justify-between">
              <button className="flex flex-col items-center p-2 hover:bg-gray-700 rounded-lg transition-colors">
                <CreditCard className="w-5 h-5 text-green-400 mb-1" />
                <span className="text-xs text-gray-400">Cobrar</span>
              </button>
              <button className="flex flex-col items-center p-2 hover:bg-gray-700 rounded-lg transition-colors">
                <Printer className="w-5 h-5 text-blue-400 mb-1" />
                <span className="text-xs text-gray-400">Imprimir</span>
              </button>
              <button className="flex flex-col items-center p-2 hover:bg-gray-700 rounded-lg transition-colors">
                <Split className="w-5 h-5 text-purple-400 mb-1" />
                <span className="text-xs text-gray-400">Dividir</span>
              </button>
              <button className="flex flex-col items-center p-2 hover:bg-gray-700 rounded-lg transition-colors">
                <Trash2 className="w-5 h-5 text-red-400 mb-1" />
                <span className="text-xs text-gray-400">Cancelar</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40"
          onClick={onClose}
        />
      )}
    </>
  );
}

export default QuickActionPanel;
