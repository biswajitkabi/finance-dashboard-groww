// Widget Types
export type WidgetType = 'table' | 'card' | 'chart';

export type ChartInterval = '1min' | '5min' | '15min' | '30min' | '60min' | 'daily' | 'weekly' | 'monthly';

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
  config: {
    displayMode?: string;
    itemsPerPage?: number;
    searchEnabled?: boolean;
    cardType?: CardType;
    symbols?: string[];
    chartType?: 'line' | 'candle';
    symbol?: string;
    interval?: ChartInterval;
  };
  createdAt: number;
  
  // Table specific (optional - for backward compatibility)
  tableConfig?: {
    itemsPerPage: number;
    searchEnabled: boolean;
    filtersEnabled: boolean;
  };
  
  // Card specific (optional - for backward compatibility)
  cardConfig?: {
    cardType: CardType;
    dataPath?: string;
  };
  
  // Chart specific (optional - for backward compatibility)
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
  theme: 'light' | 'dark';
  addWidget: (widget: WidgetConfig) => void;
  removeWidget: (id: string) => void;
  updateWidget: (id: string, updates: Partial<WidgetConfig>) => void;
  reorderWidgets: (widgets: WidgetConfig[]) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  exportConfig: () => string;
  importConfig: (config: string) => void;
  clearDashboard: () => void;
}

// API Response Types
export interface StockQuote {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  timestamp: string;
}

export interface TimeSeriesData {
  timestamp: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface CompanyOverview {
  symbol: string;
  name: string;
  description: string;
  sector: string;
  industry: string;
  marketCap: number;
  peRatio: number;
  dividendYield: number;
}

export interface TopGainerLoser {
  ticker: string;
  price: number;
  changeAmount: number;
  changePercentage: number;
  volume: number;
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