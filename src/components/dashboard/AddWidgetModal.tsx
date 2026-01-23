'use client';

import React, { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { CreditCard, Table2, BarChart3, CheckCircle, AlertCircle } from 'lucide-react';
import { useDashboardStore } from '@/store/useDashboardStore';
import { WidgetConfig } from '@/types';
import { generateId } from '@/lib/utils/helpers';

interface AddWidgetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type DisplayMode = 'card' | 'table' | 'chart';

export function AddWidgetModal({ isOpen, onClose }: AddWidgetModalProps) {
  const { addWidget } = useDashboardStore();
  
  // Form state
  const [widgetName, setWidgetName] = useState('');
  const [apiUrl, setApiUrl] = useState('');
  const [refreshInterval, setRefreshInterval] = useState(30);
  const [displayMode, setDisplayMode] = useState<DisplayMode>('card');
  const [showArraysOnly, setShowArraysOnly] = useState(false);
  
  // API testing state
  const [apiData, setApiData] = useState<any>(null);
  const [apiError, setApiError] = useState<string>('');
  const [isTestingApi, setIsTestingApi] = useState(false);
  const [apiTested, setApiTested] = useState(false);
  
  // Field selection
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [availableFields, setAvailableFields] = useState<string[]>([]);

  const handleTestApi = async () => {
    if (!apiUrl.trim()) {
      setApiError('Please enter an API URL');
      return;
    }

    setIsTestingApi(true);
    setApiError('');
    setApiTested(false);

    try {
      const response = await fetch(apiUrl);
      
      if (!response.ok) {
        throw new Error(`API returned ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setApiData(data);
      setApiTested(true);
      
      // Extract fields from response
      const fields = extractFields(data, showArraysOnly);
      setAvailableFields(fields);
      
    } catch (error) {
      setApiError(error instanceof Error ? error.message : 'Failed to connect to API');
      setApiTested(false);
    } finally {
      setIsTestingApi(false);
    }
  };

  const extractFields = (obj: any, arraysOnly: boolean, prefix = ''): string[] => {
    let fields: string[] = [];
    
    if (Array.isArray(obj)) {
      // For arrays, extract fields from first item
      if (obj.length > 0) {
        fields = extractFields(obj[0], arraysOnly, prefix);
      }
      return fields;
    }
    
    if (typeof obj === 'object' && obj !== null) {
      Object.keys(obj).forEach(key => {
        const path = prefix ? `${prefix}.${key}` : key;
        const value = obj[key];
        
        if (Array.isArray(value)) {
          fields.push(path);
          if (!arraysOnly) {
            fields = fields.concat(extractFields(value, arraysOnly, path));
          }
        } else if (typeof value === 'object' && value !== null) {
          fields = fields.concat(extractFields(value, arraysOnly, path));
        } else {
          if (!arraysOnly) {
            fields.push(path);
          }
        }
      });
    }
    
    return fields;
  };

  const toggleFieldSelection = (field: string) => {
    setSelectedFields(prev => 
      prev.includes(field) 
        ? prev.filter(f => f !== field)
        : [...prev, field]
    );
  };

  const handleAddWidget = () => {
    if (!widgetName.trim() || !apiUrl.trim() || selectedFields.length === 0) {
      alert('Please fill all required fields and select at least one field to display');
      return;
    }

    const widget: WidgetConfig = {
      id: generateId(),
      type: displayMode === 'table' ? 'table' : displayMode === 'chart' ? 'chart' : 'card',
      title: widgetName,
      position: 0,
      apiEndpoint: apiUrl,
      refreshInterval,
      selectedFields,
      config: {
        displayMode,
      },
      createdAt: Date.now(),
    };

    addWidget(widget);
    handleClose();
  };

  const handleClose = () => {
    setWidgetName('');
    setApiUrl('');
    setRefreshInterval(30);
    setDisplayMode('card');
    setApiData(null);
    setApiError('');
    setApiTested(false);
    setSelectedFields([]);
    setAvailableFields([]);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Add New Widget" size="lg">
      <div className="space-y-6">
        {/* Widget Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Widget Name
          </label>
          <input
            type="text"
            value={widgetName}
            onChange={(e) => setWidgetName(e.target.value)}
            placeholder="e.g., Bitcoin Price Tracker"
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* API URL */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            API URL
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={apiUrl}
              onChange={(e) => setApiUrl(e.target.value)}
              placeholder="e.g., https://api.coinbase.com/v2/exchange-rates?currency=BTC"
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <Button
              onClick={handleTestApi}
              disabled={isTestingApi || !apiUrl.trim()}
              variant="secondary"
              size="md"
            >
              {isTestingApi ? 'Testing...' : 'Test'}
            </Button>
          </div>
          
          {/* API Test Status */}
          {apiTested && !apiError && (
            <div className="mt-2 flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
              <CheckCircle className="w-4 h-4" />
              API connection successful! {availableFields.length} top-level fields found.
            </div>
          )}
          {apiError && (
            <div className="mt-2 flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
              <AlertCircle className="w-4 h-4" />
              {apiError}
            </div>
          )}
        </div>

        {/* Refresh Interval */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Refresh Interval (seconds)
          </label>
          <input
            type="number"
            value={refreshInterval}
            onChange={(e) => setRefreshInterval(parseInt(e.target.value) || 30)}
            min="5"
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Display Mode */}
        {apiTested && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Display Mode
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setDisplayMode('card')}
                  className={`flex-1 p-3 rounded-lg border-2 transition-colors ${
                    displayMode === 'card'
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-300 dark:border-gray-600 hover:border-blue-300'
                  }`}
                >
                  <CreditCard className="w-5 h-5 mx-auto mb-1" />
                  <span className="text-sm font-medium">Card</span>
                </button>
                <button
                  onClick={() => setDisplayMode('table')}
                  className={`flex-1 p-3 rounded-lg border-2 transition-colors ${
                    displayMode === 'table'
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-300 dark:border-gray-600 hover:border-blue-300'
                  }`}
                >
                  <Table2 className="w-5 h-5 mx-auto mb-1" />
                  <span className="text-sm font-medium">Table</span>
                </button>
                <button
                  onClick={() => setDisplayMode('chart')}
                  className={`flex-1 p-3 rounded-lg border-2 transition-colors ${
                    displayMode === 'chart'
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-300 dark:border-gray-600 hover:border-blue-300'
                  }`}
                >
                  <BarChart3 className="w-5 h-5 mx-auto mb-1" />
                  <span className="text-sm font-medium">Chart</span>
                </button>
              </div>
            </div>

            {/* Field Selection */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Select Fields to Display
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <input
                    type="checkbox"
                    checked={showArraysOnly}
                    onChange={(e) => {
                      setShowArraysOnly(e.target.checked);
                      if (apiData) {
                        const fields = extractFields(apiData, e.target.checked);
                        setAvailableFields(fields);
                      }
                    }}
                    className="rounded"
                  />
                  Show arrays only (for table view)
                </label>
              </div>
              
              <div className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 max-h-64 overflow-y-auto bg-gray-50 dark:bg-gray-900/50">
                {availableFields.length === 0 ? (
                  <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                    No fields found. Try testing the API first.
                  </p>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                      Available Fields
                    </p>
                    {availableFields.map(field => (
                      <div
                        key={field}
                        className="flex items-center justify-between p-2 rounded bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
                        onClick={() => toggleFieldSelection(field)}
                      >
                        <div className="flex items-center gap-2 flex-1">
                          <input
                            type="checkbox"
                            checked={selectedFields.includes(field)}
                            onChange={() => {}}
                            className="rounded"
                          />
                          <span className="text-sm font-mono text-gray-700 dark:text-gray-300">
                            {field}
                          </span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFieldSelection(field);
                          }}
                          className="text-blue-600 dark:text-blue-400 text-xs hover:underline"
                        >
                          {selectedFields.includes(field) ? '−' : '+'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Selected Fields */}
              {selectedFields.length > 0 && (
                <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Selected Fields
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedFields.map(field => (
                      <span
                        key={field}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded text-xs"
                      >
                        {field}
                        <button
                          onClick={() => toggleFieldSelection(field)}
                          className="hover:text-red-600"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          <Button onClick={handleClose} variant="secondary" className="flex-1">
            Cancel
          </Button>
          <Button
            onClick={handleAddWidget}
            variant="primary"
            className="flex-1"
            disabled={!apiTested || selectedFields.length === 0}
          >
            Add Widget
          </Button>
        </div>
      </div>
    </Modal>
  );
}