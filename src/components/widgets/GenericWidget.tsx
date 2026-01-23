'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { LoadingState } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { RefreshCw } from 'lucide-react';
import { formatDate } from '@/lib/utils/helpers';

interface GenericWidgetProps {
  title: string;
  apiEndpoint: string;
  selectedFields: string[];
  refreshInterval: number;
  displayMode?: 'card' | 'table' | 'chart';
}

export function GenericWidget({
  title,
  apiEndpoint,
  selectedFields,
  refreshInterval,
  displayMode = 'card',
}: GenericWidgetProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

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

  const getNestedValue = (obj: any, path: string): any => {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  };

  const renderCardView = () => {
    if (!data) return null;

    return (
      <div className="space-y-3">
        {selectedFields.map(field => {
          const value = getNestedValue(data, field);
          const displayValue = typeof value === 'object' ? JSON.stringify(value) : String(value);

          return (
            <div key={field} className="p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">{field}</p>
              <p className="font-semibold text-gray-900 dark:text-gray-100 break-all">
                {displayValue}
              </p>
            </div>
          );
        })}
      </div>
    );
  };

  const renderTableView = () => {
    if (!data) return null;

    // Find first array in selected fields
    const arrayField = selectedFields.find(field => {
      const value = getNestedValue(data, field);
      return Array.isArray(value);
    });

    if (!arrayField) {
      return <p className="text-sm text-gray-500">No array data found</p>;
    }

    const arrayData = getNestedValue(data, arrayField);
    if (!Array.isArray(arrayData) || arrayData.length === 0) {
      return <p className="text-sm text-gray-500">Empty array</p>;
    }

    const headers = Object.keys(arrayData[0]);

    return (
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700">
              {headers.map(header => (
                <th
                  key={header}
                  className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {arrayData.slice(0, 6).map((row: any, idx: number) => (
              <tr key={idx} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                {headers.map(header => (
                  <td key={header} className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                    {typeof row[header] === 'object' ? JSON.stringify(row[header]) : String(row[header])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <LoadingState message="Fetching data..." />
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
          <ErrorState message={error} onRetry={fetchData} />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{title}</CardTitle>
          <div className="flex items-center gap-2">
            {lastUpdated && (
              <span className="text-xs text-gray-500 dark:text-gray-400">
                Updated: {formatDate(lastUpdated)}
              </span>
            )}
            <button
              onClick={fetchData}
              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {displayMode === 'table' ? renderTableView() : renderCardView()}
      </CardContent>
    </Card>
  );
}