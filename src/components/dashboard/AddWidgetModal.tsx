'use client';

import React, { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { BarChart3, Table2, CreditCard } from 'lucide-react';
import { useDashboardStore } from '@/store/useDashboardStore';
import { WidgetConfig, WidgetType, CardType, ChartInterval } from '@/types';
import { generateId } from '@/lib/utils/helpers';
import { DEMO_SYMBOLS } from '@/config/api';

interface AddWidgetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddWidgetModal({ isOpen, onClose }: AddWidgetModalProps) {
  const { addWidget } = useDashboardStore();
  const [step, setStep] = useState<'type' | 'config'>('type');
  const [selectedType, setSelectedType] = useState<WidgetType>('table');
  const [title, setTitle] = useState('');
  const [cardType, setCardType] = useState<CardType>('watchlist');
  const [chartSymbol, setChartSymbol] = useState('AAPL');
  const [chartInterval, setChartInterval] = useState<ChartInterval>('daily');
  const [symbols, setSymbols] = useState<string[]>(DEMO_SYMBOLS.slice(0, 4));

  const handleTypeSelect = (type: WidgetType) => {
    setSelectedType(type);
    setStep('config');
    
    // Set default titles
    if (type === 'table') setTitle('Stock Table');
    if (type === 'card') setTitle('Watchlist');
    if (type === 'chart') setTitle('Stock Chart');
  };

  const handleAddWidget = () => {
    const baseConfig: WidgetConfig = {
      id: generateId(),
      type: selectedType,
      title: title || 'Untitled Widget',
      position: 0,
      apiEndpoint: 'GLOBAL_QUOTE',
      refreshInterval: 60,
      createdAt: Date.now(),
    };

    if (selectedType === 'table') {
      baseConfig.config = {
        itemsPerPage: 5,
        searchEnabled: true,
        symbols,
      };
    } else if (selectedType === 'card') {
      baseConfig.config = {
        cardType,
        symbols,
      };
    } else if (selectedType === 'chart') {
      baseConfig.config = {
        chartType: 'line',
        symbol: chartSymbol,
        interval: chartInterval,
      };
    }

    addWidget(baseConfig);
    handleClose();
  };

  const handleClose = () => {
    setStep('type');
    setTitle('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Add Widget" size="lg">
      {step === 'type' ? (
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            Select the type of widget you want to add:
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Table Widget */}
            <button
              onClick={() => handleTypeSelect('table')}
              className="p-6 rounded-lg border-2 border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 transition-colors text-left group"
            >
              <div className="flex flex-col items-center text-center space-y-3">
                <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/20 group-hover:bg-blue-200 dark:group-hover:bg-blue-900/30 transition-colors">
                  <Table2 className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
                    Table Widget
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Display stocks in a searchable, paginated table
                  </p>
                </div>
              </div>
            </button>

            {/* Card Widget */}
            <button
              onClick={() => handleTypeSelect('card')}
              className="p-6 rounded-lg border-2 border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 transition-colors text-left group"
            >
              <div className="flex flex-col items-center text-center space-y-3">
                <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/20 group-hover:bg-green-200 dark:group-hover:bg-green-900/30 transition-colors">
                  <CreditCard className="w-8 h-8 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
                    Card Widget
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Show watchlist, gainers, or performance metrics
                  </p>
                </div>
              </div>
            </button>

            {/* Chart Widget */}
            <button
              onClick={() => handleTypeSelect('chart')}
              className="p-6 rounded-lg border-2 border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 transition-colors text-left group"
            >
              <div className="flex flex-col items-center text-center space-y-3">
                <div className="p-3 rounded-lg bg-purple-100 dark:bg-purple-900/20 group-hover:bg-purple-200 dark:group-hover:bg-purple-900/30 transition-colors">
                  <BarChart3 className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
                    Chart Widget
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Visualize stock prices with line or candlestick charts
                  </p>
                </div>
              </div>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Title Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Widget Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter widget title"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Card Type Selection */}
          {selectedType === 'card' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Card Type
              </label>
              <select
                value={cardType}
                onChange={(e) => setCardType(e.target.value as CardType)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500"
              >
                <option value="watchlist">Watchlist</option>
                <option value="gainers">Market Gainers</option>
                <option value="performance">Performance Data</option>
                <option value="financial">Financial Data</option>
              </select>
            </div>
          )}

          {/* Chart Configuration */}
          {selectedType === 'chart' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Stock Symbol
                </label>
                <input
                  type="text"
                  value={chartSymbol}
                  onChange={(e) => setChartSymbol(e.target.value.toUpperCase())}
                  placeholder="e.g., AAPL"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Time Interval
                </label>
                <select
                  value={chartInterval}
                  onChange={(e) => setChartInterval(e.target.value as ChartInterval)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
            </>
          )}

          {/* Symbol Selection for Table/Card */}
          {(selectedType === 'table' || selectedType === 'card') && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Stock Symbols (comma-separated)
              </label>
              <input
                type="text"
                value={symbols.join(', ')}
                onChange={(e) =>
                  setSymbols(
                    e.target.value
                      .split(',')
                      .map((s) => s.trim().toUpperCase())
                      .filter(Boolean)
                  )
                }
                placeholder="e.g., AAPL, GOOGL, MSFT"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500"
              />
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Current symbols: {symbols.join(', ')}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button onClick={() => setStep('type')} variant="secondary" className="flex-1">
              Back
            </Button>
            <Button onClick={handleAddWidget} variant="primary" className="flex-1">
              Add Widget
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}