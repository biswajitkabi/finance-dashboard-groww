import { apiClient } from './client';
import { API_ENDPOINTS } from '@/config/api';
import {
  StockQuote,
  TimeSeriesData,
  CompanyOverview,
  TopGainerLoser,
} from '@/types';

// Get real-time stock quote
export async function getStockQuote(symbol: string): Promise<StockQuote> {
  const cacheKey = `quote_${symbol}`;
  const cached = apiClient.getCachedData<StockQuote>(cacheKey);
  if (cached) return cached;

  const response = await apiClient.request<any>({
    function: API_ENDPOINTS.GLOBAL_QUOTE,
    symbol,
  });

  const quote = response['Global Quote'];
  const result: StockQuote = {
    symbol: quote['01. symbol'],
    price: parseFloat(quote['05. price']),
    change: parseFloat(quote['09. change']),
    changePercent: parseFloat(quote['10. change percent'].replace('%', '')),
    volume: parseInt(quote['06. volume']),
    timestamp: quote['07. latest trading day'],
  };

  apiClient.setCachedData(cacheKey, result);
  return result;
}

// Get time series data for charts
export async function getTimeSeries(
  symbol: string,
  interval: string = 'daily'
): Promise<TimeSeriesData[]> {
  const cacheKey = `timeseries_${symbol}_${interval}`;
  const cached = apiClient.getCachedData<TimeSeriesData[]>(cacheKey);
  if (cached) return cached;

  let functionName = API_ENDPOINTS.DAILY;
  const params: Record<string, string> = { symbol };

  if (interval !== 'daily' && interval !== 'weekly' && interval !== 'monthly') {
    functionName = API_ENDPOINTS.INTRADAY;
    params.interval = interval;
  } else {
    functionName =
      interval === 'weekly'
        ? API_ENDPOINTS.WEEKLY
        : interval === 'monthly'
        ? API_ENDPOINTS.MONTHLY
        : API_ENDPOINTS.DAILY;
  }

  params.function = functionName;

  const response = await apiClient.request<any>(params);

  // Parse time series data
  const timeSeriesKey = Object.keys(response).find((key) =>
    key.includes('Time Series')
  );

  if (!timeSeriesKey) {
    throw new Error('Invalid time series response');
  }

  const timeSeries = response[timeSeriesKey];
  const result: TimeSeriesData[] = Object.entries(timeSeries)
    .map(([timestamp, data]: [string, any]) => ({
      timestamp,
      open: parseFloat(data['1. open']),
      high: parseFloat(data['2. high']),
      low: parseFloat(data['3. low']),
      close: parseFloat(data['4. close']),
      volume: parseInt(data['5. volume']),
    }))
    .slice(0, 100) // Limit to 100 data points
    .reverse();

  apiClient.setCachedData(cacheKey, result);
  return result;
}

// Get company overview
export async function getCompanyOverview(
  symbol: string
): Promise<CompanyOverview> {
  const cacheKey = `overview_${symbol}`;
  const cached = apiClient.getCachedData<CompanyOverview>(cacheKey);
  if (cached) return cached;

  const response = await apiClient.request<any>({
    function: API_ENDPOINTS.OVERVIEW,
    symbol,
  });

  const result: CompanyOverview = {
    symbol: response.Symbol,
    name: response.Name,
    description: response.Description,
    sector: response.Sector,
    industry: response.Industry,
    marketCap: parseInt(response.MarketCapitalization),
    peRatio: parseFloat(response.PERatio),
    dividendYield: parseFloat(response.DividendYield),
  };

  apiClient.setCachedData(cacheKey, result);
  return result;
}

// Get top gainers and losers
export async function getTopGainersLosers(): Promise<{
  gainers: TopGainerLoser[];
  losers: TopGainerLoser[];
}> {
  const cacheKey = 'top_gainers_losers';
  const cached = apiClient.getCachedData<{
    gainers: TopGainerLoser[];
    losers: TopGainerLoser[];
  }>(cacheKey);
  if (cached) return cached;

  const response = await apiClient.request<any>({
    function: API_ENDPOINTS.TOP_GAINERS_LOSERS,
  });

  const result = {
    gainers: response.top_gainers.slice(0, 5).map((item: any) => ({
      ticker: item.ticker,
      price: parseFloat(item.price),
      changeAmount: parseFloat(item.change_amount),
      changePercentage: parseFloat(item.change_percentage.replace('%', '')),
      volume: parseInt(item.volume),
    })),
    losers: response.top_losers.slice(0, 5).map((item: any) => ({
      ticker: item.ticker,
      price: parseFloat(item.price),
      changeAmount: parseFloat(item.change_amount),
      changePercentage: parseFloat(item.change_percentage.replace('%', '')),
      volume: parseInt(item.volume),
    })),
  };

  apiClient.setCachedData(cacheKey, result);
  return result;
}

// Search symbols
export async function searchSymbols(keywords: string): Promise<any[]> {
  if (!keywords.trim()) return [];

  const response = await apiClient.request<any>({
    function: API_ENDPOINTS.SYMBOL_SEARCH,
    keywords,
  });

  return response.bestMatches?.slice(0, 10) || [];
}