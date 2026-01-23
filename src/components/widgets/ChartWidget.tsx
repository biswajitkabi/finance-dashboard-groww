'use client';

import React, { useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { LoadingState } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { useTimeSeries } from '@/lib/hooks/useStockData';
import { formatCurrency, formatDate } from '@/lib/utils/helpers';
import { ChartInterval } from '@/types';

interface ChartWidgetProps {
  title: string;
  symbol: string;
  chartType?: 'line' | 'candle';
  interval?: ChartInterval;
}

export function ChartWidget({
  title,
  symbol,
  chartType = 'line',
  interval = 'daily',
}: ChartWidgetProps) {
  const [selectedInterval, setSelectedInterval] = useState<ChartInterval>(interval);
  const { data, isLoading, error, refetch } = useTimeSeries(symbol, selectedInterval);

  const intervals: ChartInterval[] = ['daily', 'weekly', 'monthly'];

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <LoadingState message="Loading chart data..." />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <ErrorState
            message={error.message || 'Failed to load chart data'}
            onRetry={() => refetch()}
          />
        </CardContent>
      </Card>
    );
  }

  // Format data for charts
  const chartData = data?.map((item) => ({
    date: formatDate(item.timestamp),
    price: item.close,
    high: item.high,
    low: item.low,
    open: item.open,
    volume: item.volume,
  })) || [];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            <CardTitle>{title} - {symbol}</CardTitle>
          </div>
          <div className="flex gap-2">
            {intervals.map((int) => (
              <button
                key={int}
                onClick={() => setSelectedInterval(int)}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                  selectedInterval === int
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {int.charAt(0).toUpperCase() + int.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {chartType === 'line' ? (
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
              <XAxis
                dataKey="date"
                stroke="#9CA3AF"
                fontSize={12}
                tickLine={false}
              />
              <YAxis
                stroke="#9CA3AF"
                fontSize={12}
                tickLine={false}
                tickFormatter={(value) => `$${value.toFixed(0)}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#fff',
                }}
                formatter={(value: number | undefined) => [
                  value !== undefined ? formatCurrency(value) : '-',
                  'Price'
                ]}
              />
              <Line
                type="monotone"
                dataKey="price"
                stroke="#3B82F6"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
              <XAxis
                dataKey="date"
                stroke="#9CA3AF"
                fontSize={12}
                tickLine={false}
              />
              <YAxis
                stroke="#9CA3AF"
                fontSize={12}
                tickLine={false}
                tickFormatter={(value) => `$${value.toFixed(0)}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#fff',
                }}
                formatter={(value: number | undefined) => [
                  value !== undefined ? formatCurrency(value) : '-',
                  'Price'
                ]}
              />
              <Bar dataKey="high" fill="#10B981" />
              <Bar dataKey="low" fill="#EF4444" />
            </BarChart>
          </ResponsiveContainer>
        )}

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mt-6">
          <div className="text-center p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Open</p>
            <p className="font-semibold text-gray-900 dark:text-gray-100">
              {data && data.length > 0 ? formatCurrency(data[data.length - 1].open) : '-'}
            </p>
          </div>
          <div className="text-center p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">High</p>
            <p className="font-semibold text-green-600 dark:text-green-400">
              {data && data.length > 0 ? formatCurrency(data[data.length - 1].high) : '-'}
            </p>
          </div>
          <div className="text-center p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Low</p>
            <p className="font-semibold text-red-600 dark:text-red-400">
              {data && data.length > 0 ? formatCurrency(data[data.length - 1].low) : '-'}
            </p>
          </div>
          <div className="text-center p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Close</p>
            <p className="font-semibold text-gray-900 dark:text-gray-100">
              {data && data.length > 0 ? formatCurrency(data[data.length - 1].close) : '-'}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}