'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { LoadingState } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { TrendingUp, RefreshCw } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils/helpers';
import { ChartInterval } from '@/types';

interface ChartWidgetProps {
  title: string;
  apiEndpoint: string;
  selectedFields: string[];
  refreshInterval: number;
  chartType?: 'line' | 'candle';
  interval?: ChartInterval;
}

export function ChartWidget({
  title,
  apiEndpoint,
  selectedFields,
  refreshInterval,
  chartType = 'line',
  interval = 'daily',
}: ChartWidgetProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [selectedInterval, setSelectedInterval] = useState<ChartInterval>(interval);

  const getNestedValue = (obj: any, path: string): any => {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  };

  const fetchData = async () => {
    try {
      setError('');
      
      // Modify API URL based on interval if it's Alpha Vantage
      let url = apiEndpoint;
      if (url.includes('alphavantage.co') && url.includes('function=')) {
        if (selectedInterval === 'daily') {
          url = url.replace(/function=\w+/, 'function=TIME_SERIES_DAILY');
        } else if (selectedInterval === 'weekly') {
          url = url.replace(/function=\w+/, 'function=TIME_SERIES_WEEKLY');
        } else if (selectedInterval === 'monthly') {
          url = url.replace(/function=\w+/, 'function=TIME_SERIES_MONTHLY');
        }
      }

      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`API returned ${response.status}`);
      }

      const result = await response.json();
      setData(result);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [apiEndpoint, selectedInterval]);

  useEffect(() => {
    const interval = setInterval(fetchData, refreshInterval * 1000);
    return () => clearInterval(interval);
  }, [refreshInterval]);

  // Process data for chart
  const chartData = useMemo(() => {
    if (!data) return [];

    // Try to find array data
    for (const field of selectedFields) {
      const value = getNestedValue(data, field);
      if (Array.isArray(value)) {
        return value.slice(0, 50).reverse();
      }
    }

    // Try to find time series object (Alpha Vantage format)
    const timeSeriesKey = Object.keys(data).find(key => 
      key.includes('Time Series') || key.includes('data')
    );

    if (timeSeriesKey && typeof data[timeSeriesKey] === 'object') {
      const timeSeries = data[timeSeriesKey];
      return Object.entries(timeSeries)
        .slice(0, 50)
        .reverse()
        .map(([date, values]: [string, any]) => ({
          date,
          value: parseFloat(values['4. close'] || values['close'] || values.value || '0'),
          high: parseFloat(values['2. high'] || values.high || '0'),
          low: parseFloat(values['3. low'] || values.low || '0'),
          open: parseFloat(values['1. open'] || values.open || '0'),
        }));
    }

    // Fallback: create chart from selected fields
    return selectedFields.map((field, idx) => ({
      name: field.split('.').pop() || field,
      value: parseFloat(String(getNestedValue(data, field))) || 0,
    })).filter(item => !isNaN(item.value));
  }, [data, selectedFields]);

  if (loading) {
    return (
      <Card>
        <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
        <CardContent><LoadingState message="Loading chart data..." /></CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
        <CardContent><ErrorState message={error} onRetry={fetchData} /></CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            <CardTitle>{title}</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            {/* Interval Selector */}
            <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
              {(['daily', 'weekly', 'monthly'] as ChartInterval[]).map(int => (
                <button
                  key={int}
                  onClick={() => setSelectedInterval(int)}
                  className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                    selectedInterval === int
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                  }`}
                >
                  {int.charAt(0).toUpperCase() + int.slice(1)}
                </button>
              ))}
            </div>
            {lastUpdated && (
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {formatDate(lastUpdated)}
              </span>
            )}
            <button
              onClick={fetchData}
              className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            No chart data available
          </div>
        ) : (
          <>
            <ResponsiveContainer width="100%" height={300}>
              {chartType === 'line' ? (
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                  <XAxis
                    dataKey="date"
                    stroke="#9CA3AF"
                    fontSize={11}
                    tickLine={false}
                    tickFormatter={(value) => {
                      if (!value) return '';
                      const date = new Date(value);
                      return isNaN(date.getTime()) ? String(value).slice(0, 6) : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                    }}
                  />
                  <YAxis
                    stroke="#9CA3AF"
                    fontSize={11}
                    tickLine={false}
                    tickFormatter={(value) => value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value.toFixed(0)}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1F2937',
                      border: 'none',
                      borderRadius: '8px',
                      color: '#fff',
                    }}
                    formatter={(value: any) => [
                      typeof value === 'number' ? (value >= 100 ? formatCurrency(value) : value.toFixed(2)) : value,
                      'Value'
                    ]}
                  />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#3B82F6"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                </LineChart>
              ) : (
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                  <XAxis dataKey="date" stroke="#9CA3AF" fontSize={11} tickLine={false} />
                  <YAxis stroke="#9CA3AF" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1F2937',
                      border: 'none',
                      borderRadius: '8px',
                      color: '#fff',
                    }}
                  />
                  <Bar dataKey="high" fill="#10B981" />
                  <Bar dataKey="low" fill="#EF4444" />
                </BarChart>
              )}
            </ResponsiveContainer>

            {/* Stats */}
            {chartData.length > 0 && chartData[0].high !== undefined && (
              <div className="grid grid-cols-4 gap-3 mt-4">
                <div className="text-center p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Open</p>
                  <p className="font-semibold text-gray-900 dark:text-gray-100 text-sm">
                    {chartData[chartData.length - 1]?.open?.toFixed(2) || '-'}
                  </p>
                </div>
                <div className="text-center p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">High</p>
                  <p className="font-semibold text-green-600 dark:text-green-400 text-sm">
                    {chartData[chartData.length - 1]?.high?.toFixed(2) || '-'}
                  </p>
                </div>
                <div className="text-center p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Low</p>
                  <p className="font-semibold text-red-600 dark:text-red-400 text-sm">
                    {chartData[chartData.length - 1]?.low?.toFixed(2) || '-'}
                  </p>
                </div>
                <div className="text-center p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Close</p>
                  <p className="font-semibold text-gray-900 dark:text-gray-100 text-sm">
                    {chartData[chartData.length - 1]?.value?.toFixed(2) || '-'}
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}