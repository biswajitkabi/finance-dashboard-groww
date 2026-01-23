import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DashboardState, WidgetConfig } from '@/types';

export const useDashboardStore = create<DashboardState>()(
  persist(
    (set, get) => ({
      widgets: [],
      theme: 'light',

      addWidget: (widget: WidgetConfig) => {
        set((state) => ({
          widgets: [...state.widgets, widget],
        }));
      },

      removeWidget: (id: string) => {
        set((state) => ({
          widgets: state.widgets.filter((w) => w.id !== id),
        }));
      },

      updateWidget: (id: string, updates: Partial<WidgetConfig>) => {
        set((state) => ({
          widgets: state.widgets.map((w) =>
            w.id === id ? { ...w, ...updates } : w
          ),
        }));
      },

      reorderWidgets: (widgets: WidgetConfig[]) => {
        set({ widgets });
      },

      setTheme: (theme: 'light' | 'dark') => {
        set({ theme });
        // Update document class for Tailwind dark mode
        if (typeof window !== 'undefined') {
          document.documentElement.classList.toggle('dark', theme === 'dark');
        }
      },

      exportConfig: () => {
        const state = get();
        return JSON.stringify(
          {
            widgets: state.widgets,
            theme: state.theme,
            exportedAt: new Date().toISOString(),
          },
          null,
          2
        );
      },

      importConfig: (config: string) => {
        try {
          const parsed = JSON.parse(config);
          if (parsed.widgets && Array.isArray(parsed.widgets)) {
            set({
              widgets: parsed.widgets,
              theme: parsed.theme || 'light',
            });
          }
        } catch (error) {
          console.error('Failed to import configuration:', error);
          throw new Error('Invalid configuration file');
        }
      },

      clearDashboard: () => {
        set({ widgets: [] });
      },
    }),
    {
      name: 'finboard-dashboard',
    }
  )
);