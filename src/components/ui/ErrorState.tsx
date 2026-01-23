import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from './Button';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  message = 'Something went wrong',
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 space-y-4">
      <div className="rounded-full bg-red-100 dark:bg-red-900/20 p-3">
        <AlertCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
      </div>
      <div className="text-center space-y-2">
        <p className="text-gray-900 dark:text-gray-100 font-medium">
          Error Loading Data
        </p>
        <p className="text-gray-600 dark:text-gray-400 text-sm max-w-md">
          {message}
        </p>
      </div>
      {onRetry && (
        <Button onClick={onRetry} variant="secondary" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Retry
        </Button>
      )}
    </div>
  );
}

export function ErrorCard({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-red-200 dark:border-red-900 p-6">
      <ErrorState message={message} onRetry={onRetry} />
    </div>
  );
}