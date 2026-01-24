"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import {
  Table2,
  CreditCard,
  BarChart3,
  CheckCircle,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { useDashboardStore } from "@/store/useDashboardStore";
import { WidgetConfig, WidgetType, CardType, ChartInterval } from "@/types";
import { generateId } from "@/lib/utils/helpers";
import { API_TEMPLATES } from "@/config/apiTemplates";

interface AddWidgetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type Step = "type" | "source" | "config";

export function AddWidgetModal({ isOpen, onClose }: AddWidgetModalProps) {
  const { addWidget } = useDashboardStore();

  const [step, setStep] = useState<Step>("type");
  const [widgetType, setWidgetType] = useState<WidgetType>("card");

  // API Configuration
  const [useTemplate, setUseTemplate] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [customApiUrl, setCustomApiUrl] = useState("");
  const [apiTested, setApiTested] = useState(false);
  const [isTestingApi, setIsTestingApi] = useState(false);
  const [apiError, setApiError] = useState("");
  const [apiData, setApiData] = useState<any>(null);
  const [availableFields, setAvailableFields] = useState<string[]>([]);

  // Widget Configuration
  const [widgetName, setWidgetName] = useState("");
  const [refreshInterval, setRefreshInterval] = useState(60);
  const [selectedFields, setSelectedFields] = useState<string[]>([]);

  // Type-specific config
  const [cardType, setCardType] = useState<CardType>("watchlist");
  const [chartInterval, setChartInterval] = useState<ChartInterval>("daily");
  const [chartType, setChartType] = useState<"line" | "candle">("line");
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const extractFields = (
    obj: any,
    prefix = "",
    maxDepth = 3,
    currentDepth = 0,
  ): string[] => {
    if (currentDepth >= maxDepth) return [];

    let fields: string[] = [];

    if (Array.isArray(obj)) {
      if (obj.length > 0) {
        fields.push(prefix);
        fields = fields.concat(
          extractFields(obj[0], prefix, maxDepth, currentDepth + 1),
        );
      }
      return fields;
    }

    if (typeof obj === "object" && obj !== null) {
      Object.keys(obj).forEach((key) => {
        const path = prefix ? `${prefix}.${key}` : key;
        const value = obj[key];

        if (Array.isArray(value)) {
          fields.push(path);
        } else if (typeof value === "object" && value !== null) {
          fields = fields.concat(
            extractFields(value, path, maxDepth, currentDepth + 1),
          );
        } else {
          fields.push(path);
        }
      });
    }

    return fields;
  };

  const handleTestApi = async () => {
    const apiUrl = useTemplate
      ? API_TEMPLATES.find((t) => t.id === selectedTemplate)?.url
      : customApiUrl;

    if (!apiUrl) {
      setApiError("Please select a template or enter a custom API URL");
      return;
    }

    setIsTestingApi(true);
    setApiError("");
    setApiTested(false);

    try {
      const response = await fetch(apiUrl);

      if (!response.ok) {
        throw new Error(
          `API returned ${response.status}: ${response.statusText}`,
        );
      }

      const data = await response.json();
      setApiData(data);
      setApiTested(true);

      const fields = extractFields(data);
      setAvailableFields(fields);

      // Auto-select template fields if using template
      if (useTemplate && selectedTemplate) {
        const template = API_TEMPLATES.find((t) => t.id === selectedTemplate);
        if (template) {
          setSelectedFields(template.fields.filter((f) => fields.includes(f)));
        }
      }
    } catch (error) {
      setApiError(
        error instanceof Error ? error.message : "Failed to connect to API",
      );
      setApiTested(false);
    } finally {
      setIsTestingApi(false);
    }
  };

  const toggleFieldSelection = (field: string) => {
    setSelectedFields((prev) =>
      prev.includes(field) ? prev.filter((f) => f !== field) : [...prev, field],
    );
  };

  const handleAddWidget = () => {
    if (!widgetName.trim() || selectedFields.length === 0) {
      alert("Please fill widget name and select at least one field");
      return;
    }

    const apiUrl = useTemplate
      ? API_TEMPLATES.find((t) => t.id === selectedTemplate)?.url || ""
      : customApiUrl;

    const baseConfig: WidgetConfig = {
      id: generateId(),
      type: widgetType,
      title: widgetName,
      position: 0,
      apiEndpoint: apiUrl,
      refreshInterval,
      selectedFields,
      config: {}, // ADD THIS LINE - Initialize empty config
      createdAt: Date.now(),
    };

    if (widgetType === "table") {
      baseConfig.tableConfig = {
        itemsPerPage,
        searchEnabled: true,
        filtersEnabled: true,
      };
      // Also add to config for consistency
      baseConfig.config = {
        itemsPerPage,
        searchEnabled: true,
      };
    } else if (widgetType === "card") {
      baseConfig.cardConfig = {
        cardType,
      };
      // Also add to config for consistency
      baseConfig.config = {
        cardType,
      };
    } else if (widgetType === "chart") {
      baseConfig.chartConfig = {
        chartType,
        interval: chartInterval,
      };
      // Also add to config for consistency
      baseConfig.config = {
        chartType,
        interval: chartInterval,
      };
    }

    addWidget(baseConfig);
    handleClose();
  };

  const handleClose = () => {
    setStep("type");
    setWidgetType("card");
    setUseTemplate(true);
    setSelectedTemplate("");
    setCustomApiUrl("");
    setApiTested(false);
    setApiError("");
    setApiData(null);
    setWidgetName("");
    setSelectedFields([]);
    setAvailableFields([]);
    onClose();
  };

  const renderStepIndicator = () => (
    <div className="flex items-center justify-center mb-6 space-x-2">
      {["type", "source", "config"].map((s, idx) => (
        <React.Fragment key={s}>
          <div
            className={`flex items-center justify-center w-8 h-8 rounded-full ${
              step === s
                ? "bg-blue-600 text-white"
                : "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
            }`}
          >
            {idx + 1}
          </div>
          {idx < 2 && (
            <div className="w-12 h-0.5 bg-gray-200 dark:bg-gray-700" />
          )}
        </React.Fragment>
      ))}
    </div>
  );

  const renderTypeSelection = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
        Select Widget Type
      </h3>
      <div className="grid grid-cols-3 gap-4">
        <button
          onClick={() => {
            setWidgetType("table");
            setWidgetName("Stock Table");
          }}
          className={`p-6 rounded-lg border-2 transition-all ${
            widgetType === "table"
              ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-lg"
              : "border-gray-200 dark:border-gray-700 hover:border-blue-300"
          }`}
        >
          <Table2 className="w-8 h-8 mx-auto mb-2 text-blue-600" />
          <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
            Table
          </h4>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            Paginated list with search & filters
          </p>
        </button>

        <button
          onClick={() => {
            setWidgetType("card");
            setWidgetName("Finance Card");
          }}
          className={`p-6 rounded-lg border-2 transition-all ${
            widgetType === "card"
              ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-lg"
              : "border-gray-200 dark:border-gray-700 hover:border-blue-300"
          }`}
        >
          <CreditCard className="w-8 h-8 mx-auto mb-2 text-green-600" />
          <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
            Card
          </h4>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            Watchlist, Gainers, Performance
          </p>
        </button>

        <button
          onClick={() => {
            setWidgetType("chart");
            setWidgetName("Stock Chart");
          }}
          className={`p-6 rounded-lg border-2 transition-all ${
            widgetType === "chart"
              ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-lg"
              : "border-gray-200 dark:border-gray-700 hover:border-blue-300"
          }`}
        >
          <BarChart3 className="w-8 h-8 mx-auto mb-2 text-purple-600" />
          <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
            Chart
          </h4>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            Line/Candle charts with intervals
          </p>
        </button>
      </div>

      <Button
        onClick={() => setStep("source")}
        variant="primary"
        className="w-full mt-6"
      >
        Continue
      </Button>
    </div>
  );

  const renderSourceSelection = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
        Configure Data Source
      </h3>

      {/* Toggle between template and custom */}
      <div className="flex gap-2 p-1 bg-gray-100 dark:bg-gray-800 rounded-lg">
        <button
          onClick={() => setUseTemplate(true)}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
            useTemplate
              ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow"
              : "text-gray-600 dark:text-gray-400"
          }`}
        >
          <Sparkles className="w-4 h-4 inline mr-2" />
          Use Template
        </button>
        <button
          onClick={() => setUseTemplate(false)}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
            !useTemplate
              ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow"
              : "text-gray-600 dark:text-gray-400"
          }`}
        >
          Custom API
        </button>
      </div>

      {useTemplate ? (
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Select API Template
          </label>
          <select
            value={selectedTemplate}
            onChange={(e) => setSelectedTemplate(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500"
          >
            <option value="">-- Select a template --</option>
            {API_TEMPLATES.map((template) => (
              <option key={template.id} value={template.id}>
                {template.provider} - {template.name}
              </option>
            ))}
          </select>
          {selectedTemplate && (
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              {
                API_TEMPLATES.find((t) => t.id === selectedTemplate)
                  ?.description
              }
            </p>
          )}
        </div>
      ) : (
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Custom API URL
          </label>
          <input
            type="text"
            value={customApiUrl}
            onChange={(e) => setCustomApiUrl(e.target.value)}
            placeholder="https://api.example.com/data"
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500"
          />
        </div>
      )}

      <Button
        onClick={handleTestApi}
        disabled={isTestingApi || (!selectedTemplate && !customApiUrl)}
        variant="secondary"
        className="w-full"
      >
        {isTestingApi ? "Testing..." : "Test API Connection"}
      </Button>

      {apiTested && !apiError && (
        <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg text-sm text-green-700 dark:text-green-400">
          <CheckCircle className="w-5 h-5" />
          API connection successful! {availableFields.length} fields found.
        </div>
      )}

      {apiError && (
        <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg text-sm text-red-700 dark:text-red-400">
          <AlertCircle className="w-5 h-5" />
          {apiError}
        </div>
      )}

      <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
        <Button
          onClick={() => setStep("type")}
          variant="secondary"
          className="flex-1"
        >
          Back
        </Button>
        <Button
          onClick={() => setStep("config")}
          disabled={!apiTested}
          variant="primary"
          className="flex-1"
        >
          Continue
        </Button>
      </div>
    </div>
  );

  const renderConfiguration = () => (
    <div className="space-y-6 max-h-[500px] overflow-y-auto pr-2">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
        Widget Configuration
      </h3>

      {/* Widget Name */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Widget Name *
        </label>
        <input
          type="text"
          value={widgetName}
          onChange={(e) => setWidgetName(e.target.value)}
          placeholder="e.g., My Stock Watchlist"
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Refresh Interval */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Refresh Interval (seconds)
        </label>
        <input
          type="number"
          value={refreshInterval}
          onChange={(e) => setRefreshInterval(parseInt(e.target.value) || 60)}
          min="10"
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Type-specific Configuration */}
      {widgetType === "card" && (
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

      {widgetType === "chart" && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Chart Type
            </label>
            <select
              value={chartType}
              onChange={(e) =>
                setChartType(e.target.value as "line" | "candle")
              }
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500"
            >
              <option value="line">Line Chart</option>
              <option value="candle">Candlestick Chart</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Time Interval
            </label>
            <select
              value={chartInterval}
              onChange={(e) =>
                setChartInterval(e.target.value as ChartInterval)
              }
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
        </>
      )}

      {widgetType === "table" && (
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Items Per Page
          </label>
          <input
            type="number"
            value={itemsPerPage}
            onChange={(e) => setItemsPerPage(parseInt(e.target.value) || 10)}
            min="5"
            max="50"
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500"
          />
        </div>
      )}

      {/* Field Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Select Fields to Display *
        </label>
        <div className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 max-h-48 overflow-y-auto bg-gray-50 dark:bg-gray-900/50">
          {availableFields.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-4">
              No fields available
            </p>
          ) : (
            <div className="space-y-2">
              {availableFields.slice(0, 20).map((field) => (
                <label
                  key={field}
                  className="flex items-center gap-2 p-2 rounded hover:bg-white dark:hover:bg-gray-800 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedFields.includes(field)}
                    onChange={() => toggleFieldSelection(field)}
                    className="rounded"
                  />
                  <span className="text-sm font-mono text-gray-700 dark:text-gray-300 truncate">
                    {field}
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Selected Fields */}
      {selectedFields.length > 0 && (
        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
            Selected: {selectedFields.length} field(s)
          </p>
          <div className="flex flex-wrap gap-2">
            {selectedFields.map((field) => (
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

      <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
        <Button
          onClick={() => setStep("source")}
          variant="secondary"
          className="flex-1"
        >
          Back
        </Button>
        <Button
          onClick={handleAddWidget}
          disabled={!widgetName || selectedFields.length === 0}
          variant="primary"
          className="flex-1"
        >
          Add Widget
        </Button>
      </div>
    </div>
  );

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Add Widget" size="lg">
      {renderStepIndicator()}

      {step === "type" && renderTypeSelection()}
      {step === "source" && renderSourceSelection()}
      {step === "config" && renderConfiguration()}
    </Modal>
  );
}
