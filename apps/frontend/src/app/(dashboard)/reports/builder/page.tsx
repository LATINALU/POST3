'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  GripVertical,
  X,
  Play,
  Save,
  Download,
  BarChart3,
  LineChart,
  PieChart,
  AreaChart,
  Calendar,
  Filter,
  Plus,
  Eye,
  Settings2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { useReportsStore, ChartType, Dimension, Metric } from '@/store/reports-store';
import { formatCurrency } from '@/lib/utils';
import Link from 'next/link';
import toast from 'react-hot-toast';

const chartTypes: { value: ChartType; label: string; icon: React.ReactNode }[] = [
  { value: 'line', label: 'Linea', icon: <LineChart className="h-5 w-5" /> },
  { value: 'bar', label: 'Barras', icon: <BarChart3 className="h-5 w-5" /> },
  { value: 'area', label: 'Area', icon: <AreaChart className="h-5 w-5" /> },
  { value: 'pie', label: 'Pastel', icon: <PieChart className="h-5 w-5" /> },
];

interface DraggableItemProps {
  item: Dimension | Metric;
  type: 'dimension' | 'metric';
  onDragStart: (e: React.DragEvent, item: Dimension | Metric, type: string) => void;
}

function DraggableItem({ item, type, onDragStart }: DraggableItemProps) {
  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, item, type)}
      className="flex items-center gap-2 p-3 border rounded-lg cursor-move hover:bg-muted/50 transition-colors group"
    >
      <GripVertical className="h-4 w-4 text-muted-foreground group-hover:text-foreground" />
      <span className="flex-1 text-sm">{item.name}</span>
      <Badge variant="outline" className="text-xs">
        {'type' in item ? item.type : 'field' in item ? 'dim' : 'metric'}
      </Badge>
    </div>
  );
}

interface DroppedItemProps {
  item: Dimension | Metric;
  type: 'dimension' | 'metric';
  onRemove: () => void;
}

function DroppedItem({ item, type, onRemove }: DroppedItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm ${
        type === 'dimension' 
          ? 'bg-blue-100 text-blue-800 border border-blue-200' 
          : 'bg-green-100 text-green-800 border border-green-200'
      }`}
    >
      <span>{item.name}</span>
      <button
        onClick={onRemove}
        className="hover:bg-white/50 rounded-full p-0.5 transition-colors"
      >
        <X className="h-3 w-3" />
      </button>
    </motion.div>
  );
}

export default function ReportBuilderPage() {
  const {
    availableDimensions,
    availableMetrics,
    saveReport,
    chartData,
    categoryPerformance,
  } = useReportsStore();

  const [reportName, setReportName] = useState('Nuevo Reporte');
  const [selectedDimensions, setSelectedDimensions] = useState<Dimension[]>([]);
  const [selectedMetrics, setSelectedMetrics] = useState<Metric[]>([]);
  const [selectedChartType, setSelectedChartType] = useState<ChartType>('bar');
  const [dateRangeLabel, setDateRangeLabel] = useState('30d');
  const [showPreview, setShowPreview] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [reportDescription, setReportDescription] = useState('');

  const handleDragStart = (e: React.DragEvent, item: Dimension | Metric, type: string) => {
    e.dataTransfer.setData('application/json', JSON.stringify({ item, type }));
  };

  const handleDrop = (e: React.DragEvent, target: 'dimensions' | 'metrics') => {
    e.preventDefault();
    const data = JSON.parse(e.dataTransfer.getData('application/json'));
    
    if (target === 'dimensions' && data.type === 'dimension') {
      const dim = data.item as Dimension;
      if (!selectedDimensions.find(d => d.id === dim.id)) {
        setSelectedDimensions([...selectedDimensions, dim]);
      }
    } else if (target === 'metrics' && data.type === 'metric') {
      const metric = data.item as Metric;
      if (!selectedMetrics.find(m => m.id === metric.id)) {
        setSelectedMetrics([...selectedMetrics, metric]);
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const removeDimension = (id: string) => {
    setSelectedDimensions(selectedDimensions.filter(d => d.id !== id));
  };

  const removeMetric = (id: string) => {
    setSelectedMetrics(selectedMetrics.filter(m => m.id !== id));
  };

  const canGenerateReport = selectedDimensions.length > 0 && selectedMetrics.length > 0;

  const handleSaveReport = () => {
    if (!reportName.trim()) {
      toast.error('El nombre del reporte es requerido');
      return;
    }
    
    saveReport({
      name: reportName,
      description: reportDescription,
      template: 'custom',
      filters: [],
      dimensions: selectedDimensions.map(d => d.id),
      metrics: selectedMetrics.map(m => m.id),
      chartType: selectedChartType,
      dateRange: {
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        endDate: new Date(),
      },
      isScheduled: false,
    });
    
    toast.success('Reporte guardado exitosamente');
    setShowSaveDialog(false);
  };

  const generatePreviewData = () => {
    if (selectedChartType === 'pie') {
      return categoryPerformance.slice(0, 5).map(c => ({
        label: c.name,
        value: c.revenue,
      }));
    }
    return chartData.slice(0, 10);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/reports">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <Input
              value={reportName}
              onChange={(e) => setReportName(e.target.value)}
              className="text-xl font-bold border-none p-0 h-auto focus-visible:ring-0 bg-transparent"
              placeholder="Nombre del reporte"
            />
            <p className="text-muted-foreground text-sm">Constructor de reportes personalizado</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            onClick={() => setShowPreview(true)}
            disabled={!canGenerateReport}
          >
            <Eye className="h-4 w-4 mr-2" />
            Previsualizar
          </Button>
          <Button 
            onClick={() => setShowSaveDialog(true)}
            disabled={!canGenerateReport}
          >
            <Save className="h-4 w-4 mr-2" />
            Guardar Reporte
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Components Panel */}
        <div className="lg:col-span-1 space-y-6">
          {/* Dimensions */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500" />
                Dimensiones
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {availableDimensions.map((dim) => (
                <DraggableItem
                  key={dim.id}
                  item={dim}
                  type="dimension"
                  onDragStart={handleDragStart}
                />
              ))}
            </CardContent>
          </Card>

          {/* Metrics */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500" />
                Metricas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {availableMetrics.map((metric) => (
                <DraggableItem
                  key={metric.id}
                  item={metric}
                  type="metric"
                  onDragStart={handleDragStart}
                />
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Builder Area */}
        <div className="lg:col-span-3 space-y-6">
          {/* Configuration */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Settings2 className="h-5 w-5" />
                Configuracion
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Chart Type */}
                <div className="space-y-2">
                  <Label>Tipo de Grafico</Label>
                  <div className="flex gap-2">
                    {chartTypes.map((chart) => (
                      <Button
                        key={chart.value}
                        variant={selectedChartType === chart.value ? 'default' : 'outline'}
                        size="icon"
                        onClick={() => setSelectedChartType(chart.value)}
                        title={chart.label}
                      >
                        {chart.icon}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Date Range */}
                <div className="space-y-2">
                  <Label>Rango de Fechas</Label>
                  <Select value={dateRangeLabel} onValueChange={setDateRangeLabel}>
                    <SelectTrigger>
                      <Calendar className="h-4 w-4 mr-2" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7d">Ultimos 7 dias</SelectItem>
                      <SelectItem value="30d">Ultimos 30 dias</SelectItem>
                      <SelectItem value="90d">Ultimos 90 dias</SelectItem>
                      <SelectItem value="year">Este año</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Filters */}
                <div className="space-y-2">
                  <Label>Filtros</Label>
                  <Button variant="outline" className="w-full justify-start">
                    <Filter className="h-4 w-4 mr-2" />
                    Agregar filtro
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Drop Zones */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Dimensions Drop Zone */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Dimensiones (Filas/Ejes)</CardTitle>
              </CardHeader>
              <CardContent>
                <div
                  onDrop={(e) => handleDrop(e, 'dimensions')}
                  onDragOver={handleDragOver}
                  className={`min-h-[120px] border-2 border-dashed rounded-lg p-4 transition-colors ${
                    selectedDimensions.length === 0 
                      ? 'border-muted-foreground/25 bg-muted/25' 
                      : 'border-blue-300 bg-blue-50/50'
                  }`}
                >
                  {selectedDimensions.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      Arrastra dimensiones aqui
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {selectedDimensions.map((dim) => (
                        <DroppedItem
                          key={dim.id}
                          item={dim}
                          type="dimension"
                          onRemove={() => removeDimension(dim.id)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Metrics Drop Zone */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Metricas (Valores)</CardTitle>
              </CardHeader>
              <CardContent>
                <div
                  onDrop={(e) => handleDrop(e, 'metrics')}
                  onDragOver={handleDragOver}
                  className={`min-h-[120px] border-2 border-dashed rounded-lg p-4 transition-colors ${
                    selectedMetrics.length === 0 
                      ? 'border-muted-foreground/25 bg-muted/25' 
                      : 'border-green-300 bg-green-50/50'
                  }`}
                >
                  {selectedMetrics.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      Arrastra metricas aqui
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {selectedMetrics.map((metric) => (
                        <DroppedItem
                          key={metric.id}
                          item={metric}
                          type="metric"
                          onRemove={() => removeMetric(metric.id)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Preview Area */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Vista Previa
              </CardTitle>
            </CardHeader>
            <CardContent>
              {canGenerateReport ? (
                <div className="h-64 relative">
                  {selectedChartType === 'bar' && (
                    <div className="h-full flex items-end gap-2 px-4">
                      {generatePreviewData().slice(0, 8).map((d, i) => {
                        const maxValue = Math.max(...generatePreviewData().map(x => x.value));
                        const height = (d.value / maxValue) * 100;
                        return (
                          <motion.div
                            key={i}
                            initial={{ height: 0 }}
                            animate={{ height: `${height}%` }}
                            transition={{ delay: i * 0.05 }}
                            className="flex-1 bg-primary rounded-t-md relative group"
                          >
                            <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                              {formatCurrency(d.value)}
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                  {selectedChartType === 'line' && (
                    <svg viewBox="0 0 100 50" className="w-full h-full">
                      <motion.polyline
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1 }}
                        points={generatePreviewData().slice(0, 10).map((d, i, arr) => {
                          const maxValue = Math.max(...arr.map(x => x.value));
                          const x = (i / (arr.length - 1)) * 100;
                          const y = 50 - (d.value / maxValue) * 40;
                          return `${x},${y}`;
                        }).join(' ')}
                        fill="none"
                        stroke="hsl(var(--primary))"
                        strokeWidth="0.5"
                      />
                    </svg>
                  )}
                  {selectedChartType === 'pie' && (
                    <div className="flex items-center justify-center h-full">
                      <svg viewBox="0 0 100 100" className="w-48 h-48">
                        {generatePreviewData().map((d, i, arr) => {
                          const total = arr.reduce((s, x) => s + x.value, 0);
                          let startAngle = arr.slice(0, i).reduce((s, x) => s + (x.value / total) * 360, 0);
                          const angle = (d.value / total) * 360;
                          const startRad = (startAngle - 90) * (Math.PI / 180);
                          const endRad = (startAngle + angle - 90) * (Math.PI / 180);
                          const x1 = 50 + 40 * Math.cos(startRad);
                          const y1 = 50 + 40 * Math.sin(startRad);
                          const x2 = 50 + 40 * Math.cos(endRad);
                          const y2 = 50 + 40 * Math.sin(endRad);
                          const largeArc = angle > 180 ? 1 : 0;
                          const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
                          return (
                            <motion.path
                              key={i}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ delay: i * 0.1 }}
                              d={`M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`}
                              fill={colors[i % colors.length]}
                            />
                          );
                        })}
                        <circle cx="50" cy="50" r="20" fill="hsl(var(--background))" />
                      </svg>
                    </div>
                  )}
                  {selectedChartType === 'area' && (
                    <svg viewBox="0 0 100 50" className="w-full h-full">
                      <defs>
                        <linearGradient id="areaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.3" />
                          <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <motion.polygon
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        points={`0,50 ${generatePreviewData().slice(0, 10).map((d, i, arr) => {
                          const maxValue = Math.max(...arr.map(x => x.value));
                          const x = (i / (arr.length - 1)) * 100;
                          const y = 50 - (d.value / maxValue) * 40;
                          return `${x},${y}`;
                        }).join(' ')} 100,50`}
                        fill="url(#areaGrad)"
                      />
                    </svg>
                  )}
                </div>
              ) : (
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Selecciona al menos una dimension y una metrica</p>
                    <p className="text-sm">para generar la vista previa</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Save Dialog */}
      <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Guardar Reporte</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre del Reporte</Label>
              <Input
                id="name"
                value={reportName}
                onChange={(e) => setReportName(e.target.value)}
                placeholder="Mi reporte personalizado"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Descripcion (opcional)</Label>
              <Input
                id="description"
                value={reportDescription}
                onChange={(e) => setReportDescription(e.target.value)}
                placeholder="Breve descripcion del reporte"
              />
            </div>
            <div className="p-4 bg-muted rounded-lg space-y-2">
              <p className="text-sm font-medium">Resumen:</p>
              <div className="text-sm text-muted-foreground">
                <p>Dimensiones: {selectedDimensions.map(d => d.name).join(', ')}</p>
                <p>Metricas: {selectedMetrics.map(m => m.name).join(', ')}</p>
                <p>Tipo de grafico: {chartTypes.find(c => c.value === selectedChartType)?.label}</p>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSaveDialog(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSaveReport}>
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
