'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { LoadingState } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { TrendingUp, TrendingDown, Activity, DollarSign, RefreshCw } from 'lucide-react';
import { formatDate, formatCurrency, formatPercentage, getValueColor } from '@/lib/utils/helpers';
import { CardType } from '@/types';

interface CardWidgetProps {
  title: string;
  apiEndpoint: string;
  selectedFields: string[];
  refreshInterval: number;
  cardType: CardType;
}

export function CardWidget({
  title,
  apiEndpoint,
  selectedFields,
  refreshInterval,
  cardType,
}: CardWidgetProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const getNestedValue = (obj: any, path: string): any => {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  };

  const fetchData = async () => {
    try {
      setError('');
      const response = await fetch(apiEndpoint);
      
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
    const interval = setInterval(fetchData, refreshInterval * 1000);
    return () => clearInterval(interval);
  }, [apiEndpoint, refreshInterval]);

  if (loading) {
    return (
      <Card>
        <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
        <CardContent><LoadingState /></CardContent>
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

  const renderIcon = () => {
    switch (cardType) {
      case 'watchlist': return <Activity className="w-5 h-5 text-blue-600" />;
      case 'gainers': return <TrendingUp className="w-5 h-5 text-green-600" />;
      case 'performance': return <DollarSign className="w-5 h-5 text-purple-600" />;
      case 'financial': return <TrendingDown className="w-5 h-5 text-orange-600" />;
    }
  };

  const renderWatchlist = () => (
    <div className="space-y-3">
      {selectedFields.slice(0, 6).map((field, idx) => {
        const value = getNestedValue(data, field);
        const displayValue = typeof value === 'object' ? JSON.stringify(value) : String(value);
        const numValue = parseFloat(displayValue);
        const isNumber = !isNaN(numValue);

        return (
          <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
            <div className="flex-1">
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                {field.split('.').pop()}
              </p>
              <p className={`font-semibold text-lg ${isNumber && numValue < 0 ? 'text-red-600' : 'text-gray-900 dark:text-gray-100'}`}>
                {isNumber ? (numValue > 100 ? formatCurrency(numValue) : numValue.toFixed(2)) : displayValue}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderGainers = () => {
    // Try to find array data for gainers
    let gainersData: any[] = [];
    
    for (const field of selectedFields) {
      const value = getNestedValue(data, field);
      if (Array.isArray(value)) {
        gainersData = value.slice(0, 5);
        break;
      }
    }

    if (gainersData.length === 0) {
      // Fallback: show selected fields as individual items
      return (
        <div className="space-y-3">
          {selectedFields.slice(0, 5).map((field, idx) => {
            const value = getNestedValue(data, field);
            return (
              <div key={idx} className="p-3 rounded-lg bg-green-50 dark:bg-green-900/10 border border-green-100 dark:border-green-900/20">
                <p className="text-xs text-gray-600 dark:text-gray-400">{field}</p>
                <p className="font-semibold text-green-600 dark:text-green-400">
                  {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                </p>
              </div>
            );
          })}
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {gainersData.map((item, idx) => {
          const keys = Object.keys(item);
          const nameKey = keys.find(k => k.toLowerCase().includes('name') || k.toLowerCase().includes('symbol')) || keys[0];
          const valueKey = keys.find(k => k.toLowerCase().includes('price') || k.toLowerCase().includes('value')) || keys[1];
          const changeKey = keys.find(k => k.toLowerCase().includes('change') || k.toLowerCase().includes('percent')) || keys[2];

          return (
            <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-green-50 dark:bg-green-900/10 border border-green-100 dark:border-green-900/20">
              <div>
                <p className="font-semibold text-gray-900 dark:text-gray-100">{item[nameKey]}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{item[valueKey]}</p>
              </div>
              {changeKey && (
                <p className="font-medium text-green-600 dark:text-green-400">
                  {item[changeKey]}
                </p>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const renderPerformance = () => {
    const values = selectedFields.map(field => {
      const value = getNestedValue(data, field);
      return { field, value: parseFloat(String(value)) };
    }).filter(v => !isNaN(v.value));

    const avgValue = values.length > 0 
      ? values.reduce((sum, v) => sum + v.value, 0) / values.length 
      : 0;

    return (
      <div className="space-y-4">
        <div className="text-center p-6 rounded-lg bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Average Performance</p>
          <p className={`text-3xl font-bold ${getValueColor(avgValue)}`}>
            {avgValue >= 100 ? formatCurrency(avgValue) : avgValue.toFixed(2)}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {values.slice(0, 4).map(({ field, value }, idx) => (
            <div key={idx} className="p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50 text-center">
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-1 truncate">
                {field.split('.').pop()}
              </p>
              <p className={`text-lg font-bold ${getValueColor(value)}`}>
                {value >= 100 ? formatCurrency(value) : value.toFixed(2)}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderFinancial = () => {
    const values = selectedFields.map(field => {
      const value = getNestedValue(data, field);
      return { field, value: parseFloat(String(value)) };
    }).filter(v => !isNaN(v.value));

    const totalValue = values.reduce((sum, v) => sum + v.value, 0);

    return (
      <div className="space-y-4">
        <div className="p-4 rounded-lg bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Value</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {formatCurrency(totalValue)}
          </p>
        </div>
        <div className="space-y-2">
          {values.map(({ field, value }, idx) => (
            <div key={idx} className="flex justify-between items-center p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
              <span className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                {field.split('.').pop()}
              </span>
              <span className="text-sm text-gray-600 dark:text-gray-400 font-mono">
                {value >= 100 ? formatCurrency(value) : value.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {renderIcon()}
            <CardTitle>{title}</CardTitle>
          </div>
          <div className="flex items-center gap-2">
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
        {cardType === 'watchlist' && renderWatchlist()}
        {cardType === 'gainers' && renderGainers()}
        {cardType === 'performance' && renderPerformance()}
        {cardType === 'financial' && renderFinancial()}
      </CardContent>
    </Card>
  );
}