'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MousePointer,
  Move,
  Edit2,
  Minus,
  Plus,
  RefreshCw,
  Users,
  CheckCircle,
  Calendar,
  Clock,
  DoorOpen,
  Flame,
  Wine,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRestaurantStore, RestaurantTable, RestaurantArea } from '@/store/restaurant-store';
import { TableModal } from './TableModal';

interface FloorManagerProps {
  selectedTable: RestaurantTable | null;
  onTableSelect: (table: RestaurantTable | null) => void;
}

type Tool = 'select' | 'move' | 'edit';

export function FloorManager({ selectedTable, onTableSelect }: FloorManagerProps) {
  const { areas, tables, orders, getOrderByTable } = useRestaurantStore();
  
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [activeTool, setActiveTool] = useState<Tool>('select');
  const [showTableModal, setShowTableModal] = useState(false);

  const handleTableClick = (table: RestaurantTable) => {
    if (activeTool === 'select') {
      onTableSelect(table);
      setShowTableModal(true);
    }
  };

  const handleZoom = (direction: 'in' | 'out') => {
    setZoom(prev => {
      const newZoom = direction === 'in' ? prev + 0.1 : prev - 0.1;
      return Math.min(Math.max(newZoom, 0.5), 2);
    });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (activeTool === 'move') {
      setDragging(true);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (dragging && activeTool === 'move') {
      setPosition(prev => ({
        x: prev.x + e.movementX,
        y: prev.y + e.movementY,
      }));
    }
  };

  const handleMouseUp = () => {
    setDragging(false);
  };

  const resetView = () => {
    setZoom(1);
    setPosition({ x: 0, y: 0 });
  };

  const getTableColor = (status: string) => {
    switch (status) {
      case 'available': return 'from-green-600 to-green-700';
      case 'occupied': return 'from-red-600 to-red-700';
      case 'reserved': return 'from-yellow-600 to-yellow-700';
      case 'cleaning': return 'from-blue-600 to-blue-700';
      default: return 'from-gray-600 to-gray-700';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'available': return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'occupied': return <Clock className="w-4 h-4 text-red-400" />;
      case 'reserved': return <Calendar className="w-4 h-4 text-yellow-400" />;
      default: return null;
    }
  };

  return (
    <div className="h-full relative bg-gradient-to-br from-gray-800 to-gray-900 overflow-hidden">
      {/* Toolbar */}
      <div className="absolute top-4 left-4 z-10">
        <div className="bg-gray-800/90 backdrop-blur-sm rounded-xl shadow-xl p-3 border border-gray-700">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveTool('select')}
              className={cn(
                'p-2 rounded-lg transition-colors',
                activeTool === 'select' ? 'bg-blue-500 text-white' : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
              )}
              title="Seleccionar"
            >
              <MousePointer className="w-5 h-5" />
            </button>

            <button
              onClick={() => setActiveTool('move')}
              className={cn(
                'p-2 rounded-lg transition-colors',
                activeTool === 'move' ? 'bg-blue-500 text-white' : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
              )}
              title="Mover vista"
            >
              <Move className="w-5 h-5" />
            </button>

            <button
              onClick={() => setActiveTool('edit')}
              className={cn(
                'p-2 rounded-lg transition-colors',
                activeTool === 'edit' ? 'bg-blue-500 text-white' : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
              )}
              title="Editar"
            >
              <Edit2 className="w-5 h-5" />
            </button>

            <div className="h-6 w-px bg-gray-600 mx-2"></div>

            <button
              onClick={() => handleZoom('out')}
              className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-gray-300"
              title="Alejar"
            >
              <Minus className="w-5 h-5" />
            </button>

            <span className="px-3 py-2 bg-gray-700 rounded-lg text-sm font-mono text-white min-w-[60px] text-center">
              {Math.round(zoom * 100)}%
            </span>

            <button
              onClick={() => handleZoom('in')}
              className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-gray-300"
              title="Acercar"
            >
              <Plus className="w-5 h-5" />
            </button>

            <div className="h-6 w-px bg-gray-600 mx-2"></div>

            <button
              onClick={resetView}
              className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-gray-300"
              title="Resetear vista"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="absolute top-4 right-4 z-10">
        <div className="bg-gray-800/90 backdrop-blur-sm rounded-xl shadow-xl p-4 border border-gray-700">
          <h4 className="text-sm font-bold text-white mb-3">Leyenda</h4>
          <div className="space-y-2 text-sm">
            <div className="flex items-center">
              <div className="w-4 h-4 rounded bg-green-500 mr-2"></div>
              <span className="text-gray-300">Disponible</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 rounded bg-red-500 mr-2"></div>
              <span className="text-gray-300">Ocupada</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 rounded bg-yellow-500 mr-2"></div>
              <span className="text-gray-300">Reservada</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 rounded bg-blue-500 mr-2"></div>
              <span className="text-gray-300">Limpieza</span>
            </div>
          </div>
        </div>
      </div>

      {/* Floor Plan Container */}
      <div
        className={cn(
          'h-full w-full overflow-hidden',
          activeTool === 'move' ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
        )}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div
          className="relative w-full h-full transition-transform duration-100"
          style={{
            transform: `scale(${zoom}) translate(${position.x / zoom}px, ${position.y / zoom}px)`,
            transformOrigin: 'center center',
          }}
        >
          {/* Floor Background with Grid */}
          <div className="absolute inset-0 bg-gradient-to-br from-gray-700 to-gray-800">
            <div 
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage: `linear-gradient(90deg, transparent 95%, rgba(255,255,255,0.3) 100%),
                                 linear-gradient(0deg, transparent 95%, rgba(255,255,255,0.3) 100%)`,
                backgroundSize: '60px 60px',
              }}
            ></div>
          </div>

          {/* Areas */}
          {areas.map((area) => (
            <div
              key={area.id}
              className="absolute border-2 border-dashed border-gray-600 rounded-xl bg-gray-800/30"
              style={{
                left: `${10 + areas.indexOf(area) * 25}%`,
                top: '10%',
                width: '22%',
                height: '80%',
              }}
            >
              <div className="absolute top-2 left-2 px-3 py-1 bg-gray-900/80 rounded-lg text-xs font-medium text-gray-300">
                {area.name}
              </div>
            </div>
          ))}

          {/* Restaurant Elements */}
          <div
            className="absolute bg-gradient-to-r from-amber-900 to-amber-800 p-4 rounded-xl shadow-lg flex items-center justify-center"
            style={{ left: '5%', top: '40%', width: '80px', height: '120px' }}
          >
            <Wine className="w-8 h-8 text-amber-200" />
            <span className="absolute -bottom-6 text-xs text-gray-400">Bar</span>
          </div>

          <div
            className="absolute bg-gradient-to-r from-red-900 to-red-800 p-4 rounded-xl shadow-lg flex items-center justify-center"
            style={{ right: '5%', top: '40%', width: '100px', height: '80px' }}
          >
            <Flame className="w-8 h-8 text-red-200" />
            <span className="absolute -bottom-6 text-xs text-gray-400">Cocina</span>
          </div>

          <div
            className="absolute bg-gradient-to-r from-gray-900 to-gray-800 p-4 rounded-xl shadow-lg flex items-center justify-center"
            style={{ left: '45%', bottom: '5%', width: '100px', height: '60px' }}
          >
            <DoorOpen className="w-8 h-8 text-gray-200" />
            <span className="absolute -bottom-6 text-xs text-gray-400">Entrada</span>
          </div>

          {/* Tables */}
          <AnimatePresence>
            {tables.map((table) => {
              const order = getOrderByTable(table.id);
              const isSelected = selectedTable?.id === table.id;
              
              // Calculate position based on table index and area
              const areaIndex = areas.findIndex(a => a.id === table.areaId);
              const tableIndex = tables.filter(t => t.areaId === table.areaId).indexOf(table);
              const row = Math.floor(tableIndex / 3);
              const col = tableIndex % 3;
              
              const left = 15 + (areaIndex * 25) + (col * 7);
              const top = 20 + (row * 20);

              return (
                <motion.div
                  key={table.id}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleTableClick(table)}
                  className={cn(
                    'absolute cursor-pointer transition-shadow',
                    isSelected && 'z-50 ring-4 ring-yellow-400 shadow-2xl'
                  )}
                  style={{
                    left: `${left}%`,
                    top: `${top}%`,
                  }}
                >
                  {/* Table Shape */}
                  <div
                    className={cn(
                      'w-20 h-20 rounded-full bg-gradient-to-br flex flex-col items-center justify-center shadow-lg',
                      getTableColor(table.status)
                    )}
                  >
                    <span className="text-white font-bold text-lg">{table.tableNumber}</span>
                    {table.status === 'occupied' && order && (
                      <span className="text-white/80 text-xs flex items-center">
                        {order.customerCount} <Users className="w-3 h-3 ml-1" />
                      </span>
                    )}
                    {table.status === 'occupied' && order && (
                      <span className="text-white/80 text-xs font-medium">
                        ${order.totalAmount.toFixed(0)}
                      </span>
                    )}
                  </div>

                  {/* Status Indicator */}
                  <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-white flex items-center justify-center shadow-lg">
                    {getStatusIcon(table.status)}
                  </div>

                  {/* Capacity Badge */}
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-gray-900 rounded-full text-xs text-gray-300">
                    {table.capacity}p
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* Table Modal */}
      {showTableModal && selectedTable && (
        <TableModal
          table={selectedTable}
          onClose={() => {
            setShowTableModal(false);
            onTableSelect(null);
          }}
        />
      )}
    </div>
  );
}

export default FloorManager;
