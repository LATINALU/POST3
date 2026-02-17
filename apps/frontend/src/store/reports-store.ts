import { create } from 'zustand';

// Types
export type ReportPeriod = 'day' | 'week' | 'month' | 'quarter' | 'year';
export type ChartType = 'line' | 'bar' | 'pie' | 'area' | 'scatter' | 'radar' | 'heatmap';
export type MetricType = 'currency' | 'number' | 'percentage';
export type AlertSeverity = 'low' | 'medium' | 'high' | 'critical';

export interface Dimension {
  id: string;
  name: string;
  type: 'time' | 'category';
  field: string;
}

export interface Metric {
  id: string;
  name: string;
  type: MetricType;
  formula: string;
  color?: string;
}

export interface DateRange {
  startDate: Date;
  endDate: Date;
}

export interface ReportFilter {
  field: string;
  operator: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'between';
  value: any;
}

export interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  dimensions: string[];
  metrics: string[];
  defaultChart: ChartType;
  category: 'sales' | 'inventory' | 'customers' | 'employees' | 'financial';
}

export interface SalesSummary {
  totalSales: number;
  salesGrowth: number;
  transactionCount: number;
  transactionGrowth: number;
  avgTicket: number;
  avgTicketGrowth: number;
  profitMargin: number;
  marginGrowth: number;
  uniqueCustomers: number;
  topProduct: string;
}

export interface ChartDataPoint {
  label: string;
  value: number;
  [key: string]: any;
}

export interface ReportInsight {
  id: string;
  type: 'success' | 'warning' | 'info';
  message: string;
  action?: string;
  actionUrl?: string;
}

export interface BusinessAlert {
  id: string;
  type: string;
  severity: AlertSeverity;
  title: string;
  message: string;
  action?: string;
  data?: Record<string, any>;
  createdAt: Date;
  isRead: boolean;
}

export interface SavedReport {
  id: string;
  name: string;
  description?: string;
  template: string;
  filters: ReportFilter[];
  dimensions: string[];
  metrics: string[];
  chartType: ChartType;
  dateRange: DateRange;
  isScheduled: boolean;
  scheduleConfig?: {
    frequency: 'daily' | 'weekly' | 'monthly';
    time: string;
    recipients: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface TopProduct {
  id: string;
  name: string;
  sku: string;
  category: string;
  quantitySold: number;
  revenue: number;
  profit: number;
  margin: number;
  rankByQuantity: number;
  rankByRevenue: number;
}

export interface CategoryPerformance {
  id: string;
  name: string;
  productCount: number;
  revenue: number;
  cost: number;
  profit: number;
  marginPercentage: number;
  profitRank: number;
  revenueRank: number;
}

export interface EmployeePerformance {
  id: string;
  name: string;
  avatar?: string;
  salesAmount: number;
  transactionCount: number;
  avgTicket: number;
  itemsSold: number;
  hoursWorked: number;
  salesPerHour: number;
}

export interface HourlyTrend {
  hour: number;
  label: string;
  sales: number;
  transactions: number;
  avgTicket: number;
}

export interface DailySales {
  date: string;
  sales: number;
  transactions: number;
  profit: number;
  customers: number;
}

interface ReportsState {
  // Current report state
  activeReport: string;
  dateRange: DateRange;
  filters: ReportFilter[];
  chartType: ChartType;
  isLoading: boolean;
  
  // Data
  summary: SalesSummary | null;
  chartData: ChartDataPoint[];
  tableData: any[];
  insights: ReportInsight[];
  alerts: BusinessAlert[];
  
  // Specific reports data
  topProducts: TopProduct[];
  categoryPerformance: CategoryPerformance[];
  employeePerformance: EmployeePerformance[];
  hourlyTrend: HourlyTrend[];
  dailySales: DailySales[];
  
  // Saved reports
  savedReports: SavedReport[];
  
  // Available dimensions and metrics
  availableDimensions: Dimension[];
  availableMetrics: Metric[];
  reportTemplates: ReportTemplate[];
  
  // Actions
  setActiveReport: (reportId: string) => void;
  setDateRange: (range: DateRange) => void;
  setFilters: (filters: ReportFilter[]) => void;
  addFilter: (filter: ReportFilter) => void;
  removeFilter: (field: string) => void;
  setChartType: (type: ChartType) => void;
  loadReport: (reportId: string) => Promise<void>;
  saveReport: (report: Omit<SavedReport, 'id' | 'createdAt' | 'updatedAt'>) => void;
  deleteReport: (id: string) => void;
  markAlertAsRead: (id: string) => void;
  dismissAlert: (id: string) => void;
  refreshData: () => Promise<void>;
}

// Demo data generators
const generateDailySales = (): DailySales[] => {
  const data: DailySales[] = [];
  const today = new Date();
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const baseValue = 15000 + Math.random() * 10000;
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const multiplier = isWeekend ? 1.3 : 1;
    
    data.push({
      date: date.toISOString().split('T')[0],
      sales: Math.round(baseValue * multiplier),
      transactions: Math.round((50 + Math.random() * 30) * multiplier),
      profit: Math.round(baseValue * multiplier * 0.25),
      customers: Math.round((30 + Math.random() * 20) * multiplier),
    });
  }
  
  return data;
};

const generateHourlyTrend = (): HourlyTrend[] => {
  const hours = [];
  for (let h = 8; h <= 21; h++) {
    const isPeak = h >= 12 && h <= 14 || h >= 18 && h <= 20;
    const baseMultiplier = isPeak ? 2 : 1;
    
    hours.push({
      hour: h,
      label: `${h}:00`,
      sales: Math.round((1500 + Math.random() * 1000) * baseMultiplier),
      transactions: Math.round((8 + Math.random() * 5) * baseMultiplier),
      avgTicket: Math.round(150 + Math.random() * 50),
    });
  }
  return hours;
};

// Initial state with demo data
const initialState = {
  activeReport: 'sales_overview',
  dateRange: {
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    endDate: new Date(),
  },
  filters: [],
  chartType: 'line' as ChartType,
  isLoading: false,
  
  summary: {
    totalSales: 458750,
    salesGrowth: 12.5,
    transactionCount: 2847,
    transactionGrowth: 8.3,
    avgTicket: 161.12,
    avgTicketGrowth: 3.8,
    profitMargin: 28.5,
    marginGrowth: 1.2,
    uniqueCustomers: 1523,
    topProduct: 'Coca-Cola 600ml',
  },
  
  chartData: generateDailySales().map(d => ({
    label: d.date,
    value: d.sales,
    transactions: d.transactions,
    profit: d.profit,
  })),
  
  tableData: [],
  
  insights: [
    {
      id: '1',
      type: 'success' as const,
      message: 'Las ventas aumentaron 15% comparado con la semana pasada',
      action: 'Ver detalles',
    },
    {
      id: '2',
      type: 'warning' as const,
      message: '5 productos tienen stock critico y necesitan reabastecimiento',
      action: 'Ver productos',
      actionUrl: '/inventory/advanced',
    },
    {
      id: '3',
      type: 'info' as const,
      message: 'El horario pico de ventas es entre 12:00 y 14:00',
    },
  ],
  
  alerts: [
    {
      id: '1',
      type: 'LOW_STOCK',
      severity: 'high' as AlertSeverity,
      title: 'Stock Critico',
      message: 'Coca-Cola 600ml tiene solo 5 unidades',
      action: 'Reabastecer',
      createdAt: new Date(),
      isRead: false,
    },
    {
      id: '2',
      type: 'SALES_TARGET',
      severity: 'medium' as AlertSeverity,
      title: 'Meta de Ventas',
      message: 'Estas al 85% de la meta diaria',
      createdAt: new Date(),
      isRead: false,
    },
  ],
  
  topProducts: [
    { id: '1', name: 'Coca-Cola 600ml', sku: 'BEB-001', category: 'Bebidas', quantitySold: 450, revenue: 11250, profit: 3375, margin: 30, rankByQuantity: 1, rankByRevenue: 1 },
    { id: '2', name: 'Sabritas Original', sku: 'BOT-001', category: 'Botanas', quantitySold: 380, revenue: 7600, profit: 2280, margin: 30, rankByQuantity: 2, rankByRevenue: 3 },
    { id: '3', name: 'Pan Bimbo Grande', sku: 'PAN-001', category: 'Panaderia', quantitySold: 320, revenue: 9600, profit: 2400, margin: 25, rankByQuantity: 3, rankByRevenue: 2 },
    { id: '4', name: 'Leche Lala 1L', sku: 'LAC-001', category: 'Lacteos', quantitySold: 280, revenue: 5600, profit: 1120, margin: 20, rankByQuantity: 4, rankByRevenue: 4 },
    { id: '5', name: 'Huevo San Juan 12pz', sku: 'HUE-001', category: 'Basicos', quantitySold: 250, revenue: 5000, profit: 1000, margin: 20, rankByQuantity: 5, rankByRevenue: 5 },
  ],
  
  categoryPerformance: [
    { id: '1', name: 'Bebidas', productCount: 45, revenue: 125000, cost: 87500, profit: 37500, marginPercentage: 30, profitRank: 1, revenueRank: 1 },
    { id: '2', name: 'Botanas', productCount: 38, revenue: 85000, cost: 59500, profit: 25500, marginPercentage: 30, profitRank: 2, revenueRank: 2 },
    { id: '3', name: 'Lacteos', productCount: 25, revenue: 65000, cost: 52000, profit: 13000, marginPercentage: 20, profitRank: 4, revenueRank: 3 },
    { id: '4', name: 'Panaderia', productCount: 20, revenue: 55000, cost: 41250, profit: 13750, marginPercentage: 25, profitRank: 3, revenueRank: 4 },
    { id: '5', name: 'Limpieza', productCount: 30, revenue: 45000, cost: 31500, profit: 13500, marginPercentage: 30, profitRank: 5, revenueRank: 5 },
  ],
  
  employeePerformance: [
    { id: '1', name: 'Maria Garcia', salesAmount: 85000, transactionCount: 520, avgTicket: 163.46, itemsSold: 1250, hoursWorked: 160, salesPerHour: 531.25 },
    { id: '2', name: 'Juan Lopez', salesAmount: 72000, transactionCount: 480, avgTicket: 150.00, itemsSold: 1100, hoursWorked: 160, salesPerHour: 450.00 },
    { id: '3', name: 'Ana Martinez', salesAmount: 68000, transactionCount: 450, avgTicket: 151.11, itemsSold: 980, hoursWorked: 140, salesPerHour: 485.71 },
    { id: '4', name: 'Carlos Hernandez', salesAmount: 55000, transactionCount: 380, avgTicket: 144.74, itemsSold: 850, hoursWorked: 120, salesPerHour: 458.33 },
  ],
  
  hourlyTrend: generateHourlyTrend(),
  dailySales: generateDailySales(),
  
  savedReports: [],
  
  availableDimensions: [
    { id: 'date', name: 'Fecha', type: 'time' as const, field: 'created_at' },
    { id: 'hour', name: 'Hora', type: 'time' as const, field: 'hour' },
    { id: 'product', name: 'Producto', type: 'category' as const, field: 'product_id' },
    { id: 'category', name: 'Categoria', type: 'category' as const, field: 'category_id' },
    { id: 'customer', name: 'Cliente', type: 'category' as const, field: 'customer_id' },
    { id: 'employee', name: 'Empleado', type: 'category' as const, field: 'employee_id' },
    { id: 'location', name: 'Ubicacion', type: 'category' as const, field: 'location_id' },
    { id: 'payment_method', name: 'Metodo de Pago', type: 'category' as const, field: 'payment_method' },
  ],
  
  availableMetrics: [
    { id: 'total_sales', name: 'Ventas Totales', type: 'currency' as const, formula: 'SUM(total_amount)', color: '#3b82f6' },
    { id: 'quantity_sold', name: 'Cantidad Vendida', type: 'number' as const, formula: 'SUM(quantity)', color: '#10b981' },
    { id: 'transaction_count', name: 'Transacciones', type: 'number' as const, formula: 'COUNT(DISTINCT ticket)', color: '#8b5cf6' },
    { id: 'avg_ticket', name: 'Ticket Promedio', type: 'currency' as const, formula: 'AVG(total_amount)', color: '#f59e0b' },
    { id: 'profit', name: 'Ganancia', type: 'currency' as const, formula: 'SUM(profit)', color: '#22c55e' },
    { id: 'profit_margin', name: 'Margen %', type: 'percentage' as const, formula: '(SUM(profit)/SUM(total))*100', color: '#ec4899' },
    { id: 'customer_count', name: 'Clientes Unicos', type: 'number' as const, formula: 'COUNT(DISTINCT customer_id)', color: '#06b6d4' },
  ],
  
  reportTemplates: [
    {
      id: 'sales_overview',
      name: 'Resumen de Ventas',
      description: 'Vision general de ventas, transacciones y tendencias',
      icon: '📊',
      dimensions: ['date'],
      metrics: ['total_sales', 'transaction_count', 'avg_ticket'],
      defaultChart: 'line' as const,
      category: 'sales' as const,
    },
    {
      id: 'top_products',
      name: 'Productos Mas Vendidos',
      description: 'Ranking de productos por cantidad y revenue',
      icon: '🏆',
      dimensions: ['product'],
      metrics: ['quantity_sold', 'total_sales', 'profit_margin'],
      defaultChart: 'bar' as const,
      category: 'sales' as const,
    },
    {
      id: 'category_analysis',
      name: 'Analisis por Categoria',
      description: 'Rendimiento de ventas por categoria',
      icon: '📁',
      dimensions: ['category'],
      metrics: ['total_sales', 'profit', 'profit_margin'],
      defaultChart: 'pie' as const,
      category: 'sales' as const,
    },
    {
      id: 'hourly_sales',
      name: 'Ventas por Hora',
      description: 'Tendencia de ventas a lo largo del dia',
      icon: '⏰',
      dimensions: ['hour'],
      metrics: ['total_sales', 'transaction_count'],
      defaultChart: 'area' as const,
      category: 'sales' as const,
    },
    {
      id: 'employee_performance',
      name: 'Desempeno de Empleados',
      description: 'Metricas de productividad por empleado',
      icon: '👥',
      dimensions: ['employee'],
      metrics: ['total_sales', 'transaction_count', 'avg_ticket'],
      defaultChart: 'bar' as const,
      category: 'employees' as const,
    },
    {
      id: 'inventory_status',
      name: 'Estado de Inventario',
      description: 'Niveles de stock y rotacion',
      icon: '📦',
      dimensions: ['product', 'category'],
      metrics: ['quantity_sold', 'profit_margin'],
      defaultChart: 'bar' as const,
      category: 'inventory' as const,
    },
    {
      id: 'customer_analysis',
      name: 'Analisis de Clientes',
      description: 'Comportamiento y segmentacion de clientes',
      icon: '🎯',
      dimensions: ['customer'],
      metrics: ['total_sales', 'transaction_count', 'avg_ticket'],
      defaultChart: 'scatter' as const,
      category: 'customers' as const,
    },
    {
      id: 'profit_analysis',
      name: 'Analisis de Rentabilidad',
      description: 'Margenes y ganancias detalladas',
      icon: '💰',
      dimensions: ['category', 'product'],
      metrics: ['profit', 'profit_margin', 'total_sales'],
      defaultChart: 'bar' as const,
      category: 'financial' as const,
    },
  ],
};

export const useReportsStore = create<ReportsState>((set, get) => ({
  ...initialState,
  
  setActiveReport: (reportId) => {
    const template = get().reportTemplates.find(t => t.id === reportId);
    set({ 
      activeReport: reportId,
      chartType: template?.defaultChart || 'line',
    });
  },
  
  setDateRange: (range) => set({ dateRange: range }),
  
  setFilters: (filters) => set({ filters }),
  
  addFilter: (filter) => set((state) => ({
    filters: [...state.filters.filter(f => f.field !== filter.field), filter],
  })),
  
  removeFilter: (field) => set((state) => ({
    filters: state.filters.filter(f => f.field !== field),
  })),
  
  setChartType: (type) => set({ chartType: type }),
  
  loadReport: async (reportId) => {
    set({ isLoading: true });
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const template = get().reportTemplates.find(t => t.id === reportId);
    if (template) {
      set({ 
        activeReport: reportId,
        chartType: template.defaultChart,
        isLoading: false,
      });
    } else {
      set({ isLoading: false });
    }
  },
  
  saveReport: (report) => {
    const newReport: SavedReport = {
      ...report,
      id: `report_${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    set((state) => ({
      savedReports: [...state.savedReports, newReport],
    }));
  },
  
  deleteReport: (id) => set((state) => ({
    savedReports: state.savedReports.filter(r => r.id !== id),
  })),
  
  markAlertAsRead: (id) => set((state) => ({
    alerts: state.alerts.map(a => 
      a.id === id ? { ...a, isRead: true } : a
    ),
  })),
  
  dismissAlert: (id) => set((state) => ({
    alerts: state.alerts.filter(a => a.id !== id),
  })),
  
  refreshData: async () => {
    set({ isLoading: true });
    
    // Simulate API refresh
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Regenerate demo data
    const newDailySales = generateDailySales();
    const newHourlyTrend = generateHourlyTrend();
    
    set({
      dailySales: newDailySales,
      hourlyTrend: newHourlyTrend,
      chartData: newDailySales.map(d => ({
        label: d.date,
        value: d.sales,
        transactions: d.transactions,
        profit: d.profit,
      })),
      isLoading: false,
    });
  },
}));
