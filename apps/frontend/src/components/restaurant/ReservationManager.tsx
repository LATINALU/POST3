'use client';

import { useState } from 'react';
import {
  Calendar,
  Clock,
  Users,
  Phone,
  Mail,
  Plus,
  Search,
  Filter,
  Check,
  X,
  Edit,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRestaurantStore } from '@/store/restaurant-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function ReservationManager() {
  const { reservations, tables } = useRestaurantStore();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showNewReservation, setShowNewReservation] = useState(false);

  const getTableNumber = (tableId: string) => {
    const table = tables.find(t => t.id === tableId);
    return table?.tableNumber || 'N/A';
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
  };

  // Demo reservations
  const demoReservations = [
    {
      id: '1',
      customerName: 'Juan Pérez',
      customerPhone: '555-1234',
      customerEmail: 'juan@email.com',
      partySize: 4,
      tableId: 'table-1',
      reservationTime: new Date(Date.now() + 2 * 60 * 60 * 1000),
      status: 'confirmed',
      notes: 'Celebración de cumpleaños',
    },
    {
      id: '2',
      customerName: 'María García',
      customerPhone: '555-5678',
      customerEmail: 'maria@email.com',
      partySize: 2,
      tableId: 'table-5',
      reservationTime: new Date(Date.now() + 4 * 60 * 60 * 1000),
      status: 'pending',
      notes: '',
    },
    {
      id: '3',
      customerName: 'Carlos López',
      customerPhone: '555-9012',
      customerEmail: 'carlos@email.com',
      partySize: 6,
      tableId: 'table-8',
      reservationTime: new Date(Date.now() + 6 * 60 * 60 * 1000),
      status: 'confirmed',
      notes: 'Reunión de negocios',
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded-full text-xs">Confirmada</span>;
      case 'pending':
        return <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-xs">Pendiente</span>;
      case 'cancelled':
        return <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded-full text-xs">Cancelada</span>;
      case 'completed':
        return <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs">Completada</span>;
      default:
        return null;
    }
  };

  return (
    <div className="h-full bg-gradient-to-br from-gray-900 to-gray-800 text-white flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-700">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold flex items-center">
              <Calendar className="w-6 h-6 mr-3 text-purple-400" />
              Gestión de Reservaciones
            </h1>
            <p className="text-gray-400 mt-1">{formatDate(selectedDate)}</p>
          </div>

          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Buscar reservación..."
                className="pl-10 bg-gray-700 border-gray-600 text-white placeholder-gray-400 w-64"
              />
            </div>

            <Button
              onClick={() => setShowNewReservation(true)}
              className="bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              Nueva Reservación
            </Button>
          </div>
        </div>

        {/* Date Navigation */}
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setSelectedDate(new Date(selectedDate.getTime() - 86400000))}
            className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-gray-300"
          >
            ←
          </button>
          
          <div className="flex space-x-2">
            {Array.from({ length: 7 }, (_, i) => {
              const date = new Date();
              date.setDate(date.getDate() + i);
              const isSelected = date.toDateString() === selectedDate.toDateString();
              
              return (
                <button
                  key={i}
                  onClick={() => setSelectedDate(date)}
                  className={cn(
                    'px-4 py-2 rounded-lg text-center transition-colors min-w-[80px]',
                    isSelected
                      ? 'bg-purple-500 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  )}
                >
                  <div className="text-xs">{date.toLocaleDateString('es-MX', { weekday: 'short' })}</div>
                  <div className="text-lg font-bold">{date.getDate()}</div>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setSelectedDate(new Date(selectedDate.getTime() + 86400000))}
            className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-gray-300"
          >
            →
          </button>
        </div>
      </div>

      {/* Reservations List */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-4">
          {demoReservations.map((reservation) => (
            <div
              key={reservation.id}
              className="bg-gray-800 rounded-xl p-6 hover:bg-gray-750 transition-colors"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center space-x-4 mb-3">
                    <h3 className="text-xl font-bold">{reservation.customerName}</h3>
                    {getStatusBadge(reservation.status)}
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div className="flex items-center text-gray-300">
                      <Clock className="w-4 h-4 mr-2 text-gray-400" />
                      {formatTime(reservation.reservationTime)}
                    </div>
                    <div className="flex items-center text-gray-300">
                      <Users className="w-4 h-4 mr-2 text-gray-400" />
                      {reservation.partySize} personas
                    </div>
                    <div className="flex items-center text-gray-300">
                      <Phone className="w-4 h-4 mr-2 text-gray-400" />
                      {reservation.customerPhone}
                    </div>
                    <div className="flex items-center text-gray-300">
                      Mesa {getTableNumber(reservation.tableId)}
                    </div>
                  </div>

                  {reservation.notes && (
                    <div className="mt-3 p-3 bg-gray-700/50 rounded-lg text-sm text-gray-300">
                      📝 {reservation.notes}
                    </div>
                  )}
                </div>

                <div className="flex items-center space-x-2 ml-4">
                  {reservation.status === 'pending' && (
                    <>
                      <Button
                        size="sm"
                        className="bg-green-500 hover:bg-green-600"
                      >
                        <Check className="w-4 h-4 mr-1" />
                        Confirmar
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-red-500 text-red-400 hover:bg-red-500/20"
                      >
                        <X className="w-4 h-4 mr-1" />
                        Cancelar
                      </Button>
                    </>
                  )}
                  
                  {reservation.status === 'confirmed' && (
                    <>
                      <Button
                        size="sm"
                        className="bg-blue-500 hover:bg-blue-600"
                      >
                        Sentar
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-gray-500 text-gray-300 hover:bg-gray-700"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}

          {demoReservations.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <Calendar className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg">No hay reservaciones para este día</p>
              <Button
                className="mt-4"
                onClick={() => setShowNewReservation(true)}
              >
                <Plus className="w-4 h-4 mr-2" />
                Crear Reservación
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Timeline View */}
      <div className="p-6 border-t border-gray-700 bg-gray-900/50">
        <h3 className="text-sm font-medium text-gray-400 mb-3">Vista de Horarios</h3>
        <div className="flex items-center space-x-1 overflow-x-auto pb-2">
          {Array.from({ length: 14 }, (_, i) => {
            const hour = 10 + i;
            const hasReservation = demoReservations.some(r => 
              new Date(r.reservationTime).getHours() === hour
            );
            
            return (
              <div
                key={hour}
                className={cn(
                  'flex-shrink-0 w-16 h-12 rounded-lg flex flex-col items-center justify-center text-xs',
                  hasReservation
                    ? 'bg-purple-500/30 border border-purple-500 text-purple-300'
                    : 'bg-gray-800 text-gray-500'
                )}
              >
                <span className="font-medium">{hour}:00</span>
                {hasReservation && <span className="text-[10px]">•••</span>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default ReservationManager;
