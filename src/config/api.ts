export const API_CONFIG = {
  ALPHA_VANTAGE: {
    BASE_URL: 'https://www.alphavantage.co/query',
    API_KEY: process.env.NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY || 'demo',
    RATE_LIMIT: {
      PER_MINUTE: 5,
      PER_DAY: 500,
    },
  },
};

export const API_ENDPOINTS = {
  // Time Series
  INTRADAY: 'TIME_SERIES_INTRADAY',
  DAILY: 'TIME_SERIES_DAILY',
  WEEKLY: 'TIME_SERIES_WEEKLY',
  MONTHLY: 'TIME_SERIES_MONTHLY',
  
  // Quote
  GLOBAL_QUOTE: 'GLOBAL_QUOTE',
  
  // Search
  SYMBOL_SEARCH: 'SYMBOL_SEARCH',
  
  // Company
  OVERVIEW: 'OVERVIEW',
  
  // Market Data
  TOP_GAINERS_LOSERS: 'TOP_GAINERS_LOSERS',
};

export const DEMO_SYMBOLS = [
  'AAPL',
  'GOOGL',
  'MSFT',
  'AMZN',
  'TSLA',
  'META',
  'NVDA',
  'IBM',
];