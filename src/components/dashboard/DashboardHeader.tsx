'use client';

import React, { useState } from 'react';
import { Plus, Moon, Sun, Download, Upload, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useDashboardStore } from '@/store/useDashboardStore';
import { AddWidgetModal } from './AddWidgetModal';

const AnalyticsLogo = () => (
  <svg
    viewBox="0 0 64 64"
    className="w-6 h-6 text-white"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Bars */}
    <rect x="18" y="26" width="6" height="16" rx="3" fill="currentColor" />
    <rect x="29" y="20" width="6" height="22" rx="3" fill="currentColor" />
    <rect x="40" y="28" width="6" height="14" rx="3" fill="currentColor" />

    {/* Base line */}
    <rect x="16" y="44" width="32" height="4" rx="2" fill="currentColor" />
  </svg>
);


export function DashboardHeader() {
  const { theme, setTheme, exportConfig, importConfig, clearDashboard } = useDashboardStore();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const handleThemeToggle = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const handleExport = () => {
    const config = exportConfig();
    const blob = new Blob([config], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `finboard-config-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const config = event.target?.result as string;
            importConfig(config);
            alert('Dashboard configuration imported successfully!');
          } catch (error) {
            alert('Failed to import configuration. Please check the file.');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const handleClearDashboard = () => {
    if (confirm('Are you sure you want to clear all widgets? This action cannot be undone.')) {
      clearDashboard();
    }
  };

  return (
    <>
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center shadow-sm">
                <AnalyticsLogo />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                  FinBoard-Finance Dashboard
                </h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Connect to APIs and build your custom dashboard
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3">
              <Button
                onClick={() => setIsAddModalOpen(true)}
                variant="primary"
                size="sm"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Widget
              </Button>

              <div className="h-6 w-px bg-gray-300 dark:bg-gray-600" />

              <button
                onClick={handleExport}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400"
                title="Export Configuration"
              >
                <Download className="w-5 h-5" />
              </button>

              <button
                onClick={handleImport}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400"
                title="Import Configuration"
              >
                <Upload className="w-5 h-5" />
              </button>

              <button
                onClick={handleClearDashboard}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400"
                title="Clear Dashboard"
              >
                <Trash2 className="w-5 h-5" />
              </button>

              <div className="h-6 w-px bg-gray-300 dark:bg-gray-600" />

              <button
                onClick={handleThemeToggle}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400"
                title="Toggle Theme"
              >
                {theme === 'light' ? (
                  <Moon className="w-5 h-5" />
                ) : (
                  <Sun className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      <AddWidgetModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
    </>
  );
}