import { ShieldAlert, ShieldCheck } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useAvitta } from '../context/AvittaContext';
import {
  getNativeBlockerStatus,
  isNativeAndroid,
  openNativeAccessibilitySettings,
} from '../services/nativeBlocker';

interface NativeBlockerCardProps {
  /** Mostrar só quando falta ativar (para a tela Hoje). */
  onlyWhenOff?: boolean;
}

/**
 * Só aparece no APK Android. Mostra se o bloqueio real está ligado
 * e leva direto para a tela de Acessibilidade do Android.
 */
export const NativeBlockerCard: React.FC<NativeBlockerCardProps> = ({ onlyWhenOff }) => {
  const { settings } = useAvitta();
  const [serviceEnabled, setServiceEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    if (!isNativeAndroid()) return;
    const refresh = () => {
      void getNativeBlockerStatus().then((s) => setServiceEnabled(s?.serviceEnabled ?? null));
    };
    refresh();
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  if (!isNativeAndroid() || serviceEnabled === null) return null;
  if (onlyWhenOff && serviceEnabled) return null;

  if (serviceEnabled) {
    return (
      <div className="bg-[#FFFFFF] rounded-2xl p-4 flex items-start gap-3">
        <ShieldCheck className="w-6 h-6 text-[#C2410C] shrink-0" aria-hidden="true" />
        <div className="space-y-1">
          <p className="text-sm font-bold text-[#1F2937]">Bloqueio real ligado neste celular</p>
          <p className="text-xs text-[#374151] leading-relaxed">
            {settings.disciplineSimulationEnabled
              ? 'Durante uma tarefa no horário ou vencida, os apps da sua lista de distrações são cobertos pela tela do AVITTA. Ligações, emergências e o próprio AVITTA continuam liberados.'
              : 'A barreira está desligada nas Configurações. Ligue "Barreira ativa" para o bloqueio funcionar.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FFEDD5] border border-[#F97316]/60 rounded-2xl p-4 space-y-3">
      <div className="flex items-start gap-3">
        <ShieldAlert className="w-6 h-6 text-[#C2410C] shrink-0" aria-hidden="true" />
        <div className="space-y-1">
          <p className="text-sm font-bold text-[#1F2937]">Falta 1 passo para o bloqueio real</p>
          <ol className="text-xs text-[#374151] leading-relaxed list-decimal pl-4 space-y-0.5">
            <li>Toque no botão abaixo.</li>
            <li>Entre em “AVITTA Plus — Bloqueio de distrações”.</li>
            <li>Ligue a chave e confirme.</li>
          </ol>
        </div>
      </div>
      <button
        type="button"
        onClick={() => void openNativeAccessibilitySettings()}
        className="w-full min-h-[52px] rounded-2xl bg-[#F97316] hover:bg-[#EA580C] text-[#1F2937] font-bold text-base"
      >
        Ativar bloqueio
      </button>
    </div>
  );
};
