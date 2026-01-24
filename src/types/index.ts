// Widget Types
export type WidgetType = 'table' | 'card' | 'chart';
export type ChartInterval = 'daily' | 'weekly' | 'monthly';
export type CardType = 'watchlist' | 'gainers' | 'performance' | 'financial';

// Widget Configuration
export interface WidgetConfig {
  id: string;
  type: WidgetType;
  title: string;
  position: number;
  apiEndpoint: string;
  refreshInterval: number;
  selectedFields: string[];
  createdAt: number;
  
  // Table specific
  tableConfig?: {
    itemsPerPage: number;
    searchEnabled: boolean;
    filtersEnabled: boolean;
  };
  
  // Card specific
  cardConfig?: {
    cardType: CardType;
    dataPath?: string; // Path to array in API response
  };
  
  // Chart specific
  chartConfig?: {
    chartType: 'line' | 'candle';
    interval: ChartInterval;
    dataPath?: string;
    xAxisField?: string;
    yAxisField?: string;
  };
}

// Dashboard State
export interface DashboardState {
  widgets: WidgetConfig[];
  addWidget: (widget: WidgetConfig) => void;
  removeWidget: (id: string) => void;
  updateWidget: (id: string, updates: Partial<WidgetConfig>) => void;
  reorderWidgets: (widgets: WidgetConfig[]) => void;
  exportConfig: () => string;
  importConfig: (config: string) => void;
  clearDashboard: () => void;
}

// API Error Type
export interface APIError {
  message: string;
  code?: string;
  rateLimitExceeded?: boolean;
}

// API Template
export interface APITemplate {
  id: string;
  name: string;
  provider: string;
  url: string;
  description: string;
  requiresAuth: boolean;
  fields: string[];
  exampleResponse?: any;
}