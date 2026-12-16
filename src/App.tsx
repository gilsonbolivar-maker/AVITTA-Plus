import React from 'react';
import { BottomNav } from './components/BottomNav';
import { ConfiguracoesView } from './components/ConfiguracoesView';
import { DesempenhoView } from './components/DesempenhoView';
import { DisciplinaView } from './components/DisciplinaView';
import { ExecucaoView } from './components/ExecucaoView';
import { Header } from './components/Header';
import { HistoricoView } from './components/HistoricoView';
import { HojeView } from './components/HojeView';
import { SetupGate } from './components/SetupGate';
import { ReminderBanner } from './components/ReminderBanner';
import { RotinaView } from './components/RotinaView';
import { AvittaProvider, useAvitta } from './context/AvittaContext';

const AvittaShell: React.FC = () => {
  const { isLoading, loadError, settings, activeTab: chosenTab, overlay } = useAvitta();
  // No Modo simples só existem as abas Hoje e Minhas tarefas.
  const activeTab =
    settings.simpleMode && (chosenTab === 'desempenho' || chosenTab === 'historico')
      ? 'hoje'
      : chosenTab;

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] bg-[#FFF7ED] text-[#1F2937] flex flex-col items-center justify-center p-6 text-center space-y-2">
        <p className="font-display font-extrabold text-2xl text-[#1F2937]">AVITTA</p>
        <p className="text-xs font-semibold text-[#C2410C]">
          Sua decisão. Sua ação.
        </p>
        <p className="text-xs text-[#4B5563] pt-2">Carregando dados locais...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-[100dvh] bg-[#FFF7ED] text-[#1F2937] flex flex-col items-center justify-center p-6 text-center space-y-3">
        <p className="font-display font-extrabold text-xl text-[#1F2937]">
          Erro ao abrir o armazenamento local
        </p>
        <p className="text-xs text-red-700 max-w-md">{loadError}</p>
      </div>
    );
  }

  if (settings.onboardingChoice === null) {
    return <SetupGate />;
  }

  return (
    <div className="min-h-[100dvh] bg-[#FFF7ED] text-[#1F2937] flex flex-col">
      <Header />
      <ReminderBanner />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 pt-5 pb-28">
        {activeTab === 'hoje' && <HojeView />}
        {activeTab === 'rotina' && <RotinaView />}
        {activeTab === 'desempenho' && <DesempenhoView />}
        {activeTab === 'historico' && <HistoricoView />}
      </main>

      <BottomNav />

      {overlay?.type === 'configuracoes' && <ConfiguracoesView />}
      {overlay?.type === 'disciplina' && (
        <DisciplinaView
          focusOccurrenceId={overlay.focusOccurrenceId}
          initialSimulatedApp={overlay.simulatedApp}
        />
      )}
      {overlay?.type === 'execucao' && (
        <ExecucaoView occurrenceId={overlay.occurrenceId} />
      )}
    </div>
  );
};

export default function App() {
  return (
    <AvittaProvider>
      <AvittaShell />
    </AvittaProvider>
  );
}
