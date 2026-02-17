'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Receipt,
  Eye,
  Download,
  Mail,
  Filter,
  Calendar,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate } from '@/lib/utils';

const mockTickets = [
  {
    id: '1',
    ticketNumber: 'NP-20240115-ABC123',
    customer: 'Cliente General',
    total: 156.50,
    items: 3,
    paymentMethod: 'cash',
    status: 'completed',
    createdAt: new Date('2024-01-15T10:45:00'),
  },
  {
    id: '2',
    ticketNumber: 'NP-20240115-DEF456',
    customer: 'María García',
    total: 89.00,
    items: 2,
    paymentMethod: 'card',
    status: 'completed',
    createdAt: new Date('2024-01-15T10:32:00'),
  },
  {
    id: '3',
    ticketNumber: 'NP-20240115-GHI789',
    customer: 'Carlos López',
    total: 234.75,
    items: 5,
    paymentMethod: 'qr',
    status: 'completed',
    createdAt: new Date('2024-01-15T10:15:00'),
  },
  {
    id: '4',
    ticketNumber: 'NP-20240115-JKL012',
    customer: 'Cliente General',
    total: 45.00,
    items: 1,
    paymentMethod: 'cash',
    status: 'cancelled',
    createdAt: new Date('2024-01-15T09:58:00'),
  },
  {
    id: '5',
    ticketNumber: 'NP-20240115-MNO345',
    customer: 'Ana Martínez',
    total: 312.25,
    items: 4,
    paymentMethod: 'card',
    status: 'completed',
    createdAt: new Date('2024-01-15T09:42:00'),
  },
];

export default function TicketsPage() {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredTickets = mockTickets.filter(
    (ticket) =>
      ticket.ticketNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.customer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getPaymentMethodLabel = (method: string) => {
    const labels: Record<string, string> = {
      cash: 'Efectivo',
      card: 'Tarjeta',
      qr: 'QR',
      transfer: 'Transferencia',
    };
    return labels[method] || method;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge variant="success">Completado</Badge>;
      case 'cancelled':
        return <Badge variant="destructive">Cancelado</Badge>;
      case 'refunded':
        return <Badge variant="warning">Reembolsado</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Tickets</h1>
          <p className="text-muted-foreground">
            Historial de ventas y recibos
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Calendar className="h-4 w-4" />
            Hoy
          </Button>
          <Button variant="outline" className="gap-2">
            <Filter className="h-4 w-4" />
            Filtrar
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Total del Día</p>
            <p className="text-2xl font-bold text-green-600">
              {formatCurrency(837.50)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Transacciones</p>
            <p className="text-2xl font-bold">5</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Ticket Promedio</p>
            <p className="text-2xl font-bold">{formatCurrency(167.50)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Cancelaciones</p>
            <p className="text-2xl font-bold text-red-600">1</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por número de ticket o cliente..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            Tickets Recientes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredTickets.map((ticket, index) => (
              <motion.div
                key={ticket.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Receipt className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-mono font-medium">{ticket.ticketNumber}</p>
                    <p className="text-sm text-muted-foreground">
                      {ticket.customer} • {ticket.items} productos
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="font-bold">{formatCurrency(ticket.total)}</p>
                    <p className="text-xs text-muted-foreground">
                      {getPaymentMethodLabel(ticket.paymentMethod)}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm">{formatDate(ticket.createdAt)}</p>
                    {getStatusBadge(ticket.status)}
                  </div>

                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" title="Ver detalles">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" title="Descargar PDF">
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" title="Enviar por email">
                      <Mail className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
