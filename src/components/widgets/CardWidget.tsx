'use client';

import React from 'react';
import { TrendingUp, TrendingDown, DollarSign, Activity } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { LoadingState } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { useWatchlist, useTopGainersLosers } from '@/lib/hooks/useStockData';
import { formatCurrency, formatPercentage, getValueColor } from '@/lib/utils/helpers';
import { CardType } from '@/types';
import { DEMO_SYMBOLS } from '@/config/api';

interface CardWidgetProps {
  title: string;
  cardType: CardType;
  symbols?: string[];
}

export function CardWidget({
  title,
  cardType,
  symbols = DEMO_SYMBOLS.slice(0, 4),
}: CardWidgetProps) {
  if (cardType === 'watchlist') {
    return <WatchlistCard title={title} symbols={symbols} />;
  }

  if (cardType === 'gainers') {
    return <GainersCard title={title} />;
  }

  if (cardType === 'performance') {
    return <PerformanceCard title={title} symbols={symbols} />;
  }

  return <FinancialCard title={title} symbols={symbols} />;
}

// Watchlist Card
function WatchlistCard({ title, symbols }: { title: string; symbols: string[] }) {
  const { data, isLoading, error, refetch } = useWatchlist(symbols);

  if (isLoading) return <Card><CardContent><LoadingState /></CardContent></Card>;
  if (error) return <Card><CardContent><ErrorState message={error.message} onRetry={() => refetch()} /></CardContent></Card>;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-blue-600" />
          <CardTitle>{title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {data?.map((stock) => (
            <div
              key={stock.symbol}
              className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <div>
                <p className="font-semibold text-gray-900 dark:text-gray-100">
                  {stock.symbol}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {formatCurrency(stock.price)}
                </p>
              </div>
              <div className="text-right">
                <p className={`font-medium ${getValueColor(stock.changePercent)}`}>
                  {formatPercentage(stock.changePercent)}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {formatCurrency(stock.change)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// Market Gainers Card
function GainersCard({ title }: { title: string }) {
  const { data, isLoading, error, refetch } = useTopGainersLosers();

  if (isLoading) return <Card><CardContent><LoadingState /></CardContent></Card>;
  if (error) return <Card><CardContent><ErrorState message={error.message} onRetry={() => refetch()} /></CardContent></Card>;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-green-600" />
          <CardTitle>{title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {data?.gainers.map((stock) => (
            <div
              key={stock.ticker}
              className="flex items-center justify-between p-3 rounded-lg bg-green-50 dark:bg-green-900/10 border border-green-100 dark:border-green-900/20"
            >
              <div>
                <p className="font-semibold text-gray-900 dark:text-gray-100">
                  {stock.ticker}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {formatCurrency(stock.price)}
                </p>
              </div>
              <div className="text-right">
                <p className="font-medium text-green-600 dark:text-green-400">
                  {formatPercentage(stock.changePercentage)}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Vol: {(stock.volume / 1e6).toFixed(1)}M
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// Performance Card
function PerformanceCard({ title, symbols }: { title: string; symbols: string[] }) {
  const { data, isLoading, error } = useWatchlist(symbols);

  if (isLoading) return <Card><CardContent><LoadingState /></CardContent></Card>;
  if (error) return <Card><CardContent><ErrorState message={error.message} /></CardContent></Card>;

  const avgChange = data ? data.reduce((acc, s) => acc + s.changePercent, 0) / data.length : 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-blue-600" />
          <CardTitle>{title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="text-center p-6 rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Average Performance</p>
            <p className={`text-3xl font-bold ${getValueColor(avgChange)}`}>
              {formatPercentage(avgChange)}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {data?.slice(0, 4).map((stock) => (
              <div
                key={stock.symbol}
                className="p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50 text-center"
              >
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {stock.symbol}
                </p>
                <p className={`text-lg font-bold ${getValueColor(stock.changePercent)}`}>
                  {formatPercentage(stock.changePercent)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Financial Data Card
function FinancialCard({ title, symbols }: { title: string; symbols: string[] }) {
  const { data, isLoading, error } = useWatchlist(symbols);

  if (isLoading) return <Card><CardContent><LoadingState /></CardContent></Card>;
  if (error) return <Card><CardContent><ErrorState message={error.message} /></CardContent></Card>;

  const totalValue = data ? data.reduce((acc, s) => acc + s.price, 0) : 0;
  const totalVolume = data ? data.reduce((acc, s) => acc + s.volume, 0) : 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <TrendingDown className="w-5 h-5 text-purple-600" />
          <CardTitle>{title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-4">
          <div className="p-4 rounded-lg bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Portfolio Value</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {formatCurrency(totalValue)}
            </p>
          </div>
          <div className="p-4 rounded-lg bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Trading Volume</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {(totalVolume / 1e6).toFixed(2)}M
            </p>
          </div>
          <div className="space-y-2">
            {data?.slice(0, 3).map((stock) => (
              <div key={stock.symbol} className="flex justify-between items-center p-2 rounded bg-gray-50 dark:bg-gray-700/50">
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{stock.symbol}</span>
                <span className="text-sm text-gray-600 dark:text-gray-400">{formatCurrency(stock.price)}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}