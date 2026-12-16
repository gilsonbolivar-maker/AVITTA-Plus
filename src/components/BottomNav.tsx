import { BarChart3, CalendarDays, CheckSquare, History } from 'lucide-react';
import React from 'react';
import { useAvitta } from '../context/AvittaContext';
import type { AppTab } from '../types/avitta';

const TABS: Array<{
  id: AppTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'hoje', label: 'Hoje', icon: CheckSquare },
  { id: 'rotina', label: 'Rotina', icon: CalendarDays },
  { id: 'desempenho', label: 'Desempenho', icon: BarChart3 },
  { id: 'historico', label: 'Histórico', icon: History },
];

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, settings } = useAvitta();
  const tabs = settings.simpleMode
    ? TABS.filter((t) => t.id === 'hoje' || t.id === 'rotina').map((t) =>
        t.id === 'rotina' ? { ...t, label: 'Minhas tarefas' } : t
      )
    : TABS;

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-t border-[#FED7AA] pb-safe"
    >
      <div
        className={`max-w-5xl mx-auto grid ${tabs.length === 2 ? 'grid-cols-2' : 'grid-cols-4'} items-center h-[58px]`}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[44px] h-full flex flex-col items-center justify-center gap-0.5 transition-colors px-1 ${
                isActive
                  ? 'text-[#C2410C]'
                  : 'text-[#4B5563] hover:text-[#1F2937]'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span
                className={`text-[11px] leading-tight whitespace-nowrap ${
                  isActive ? 'font-bold' : 'font-medium'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
