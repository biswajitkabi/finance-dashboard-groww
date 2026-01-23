import { useQuery } from '@tanstack/react-query';
import {
  getStockQuote,
  getTimeSeries,
  getCompanyOverview,
  getTopGainersLosers,
} from '@/lib/api/service';

// Hook for stock quote
export function useStockQuote(symbol: string, enabled = true) {
  return useQuery({
    queryKey: ['stock-quote', symbol],
    queryFn: () => getStockQuote(symbol),
    enabled: enabled && !!symbol,
    staleTime: 60000, // 1 minute
    retry: 2,
  });
}

// Hook for time series data
export function useTimeSeries(
  symbol: string,
  interval: string,
  enabled = true
) {
  return useQuery({
    queryKey: ['time-series', symbol, interval],
    queryFn: () => getTimeSeries(symbol, interval),
    enabled: enabled && !!symbol,
    staleTime: 300000, // 5 minutes
    retry: 2,
  });
}

// Hook for company overview
export function useCompanyOverview(symbol: string, enabled = true) {
  return useQuery({
    queryKey: ['company-overview', symbol],
    queryFn: () => getCompanyOverview(symbol),
    enabled: enabled && !!symbol,
    staleTime: 3600000, // 1 hour
    retry: 2,
  });
}

// Hook for top gainers/losers
export function useTopGainersLosers(enabled = true) {
  return useQuery({
    queryKey: ['top-gainers-losers'],
    queryFn: getTopGainersLosers,
    enabled,
    staleTime: 300000, // 5 minutes
    retry: 2,
  });
}

// Hook for multiple stock quotes (watchlist)
export function useWatchlist(symbols: string[], enabled = true) {
  return useQuery({
    queryKey: ['watchlist', symbols.join(',')],
    queryFn: async () => {
      const promises = symbols.map((symbol) => getStockQuote(symbol));
      return Promise.all(promises);
    },
    enabled: enabled && symbols.length > 0,
    staleTime: 60000, // 1 minute
    retry: 2,
  });
}