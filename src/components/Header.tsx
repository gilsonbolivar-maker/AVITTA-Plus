import { Settings, WifiOff } from 'lucide-react';
import React from 'react';
import { useAvitta } from '../context/AvittaContext';
import { useOnlineStatus } from '../services/pwaInstall';
import { AvittaLogo } from './AvittaLogo';

export const Header: React.FC = () => {
  const { setOverlay, restrictionEval } = useAvitta();
  const isOnline = useOnlineStatus();

  return (
    <header className="sticky top-0 z-30 bg-[#FFF7ED]/95 backdrop-blur-md border-b border-[#FED7AA] pt-safe">
      <div className="max-w-5xl mx-auto px-4 h-[52px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <AvittaLogo size={30} className="shrink-0" />
          <span className="font-display font-extrabold text-lg tracking-tight text-[#1F2937] whitespace-nowrap">
            AVITTA Plus
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!isOnline && (
            <span className="flex items-center gap-1.5 text-xs font-medium text-amber-800 px-2 py-1 rounded-lg bg-[#FFEDD5] whitespace-nowrap">
              <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
              Offline
            </span>
          )}

          {restrictionEval.barrierActive && (
            <button
              type="button"
              onClick={() => setOverlay({ type: 'disciplina' })}
              className="min-h-[44px] px-3 rounded-xl bg-[#F97316] text-[#1F2937] font-semibold text-xs whitespace-nowrap shrink-0 active:scale-[0.98] transition-transform"
              aria-label="Abrir Modo Disciplina"
            >
              Disciplina ({restrictionEval.blockingOccurrences.length})
            </button>
          )}

          <button
            type="button"
            onClick={() => setOverlay({ type: 'configuracoes' })}
            className="min-h-[44px] min-w-[44px] px-2.5 rounded-xl bg-[#FFEDD5] hover:bg-[#FFEDD5] text-[#1F2937] flex items-center justify-center gap-2 transition-colors shrink-0"
            aria-label="Configurações"
            title="Configurações"
          >
            <Settings className="w-5 h-5" aria-hidden="true" />
            <span className="hidden sm:inline text-sm font-medium whitespace-nowrap">
              Configurações
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
