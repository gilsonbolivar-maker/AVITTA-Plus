import { Info } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useAvitta } from '../context/AvittaContext';
import { computePerformanceStats } from '../domain/scheduleEngine';

export const DesempenhoView: React.FC = () => {
  const { series, occurrences, nowMs } = useAvitta();
  const [periodDays, setPeriodDays] = useState<7 | 30>(7);

  const stats = useMemo(
    () => computePerformanceStats(series, occurrences, periodDays, nowMs),
    [series, occurrences, periodDays, nowMs]
  );

  const maxDailyTotal = useMemo(() => {
    let max = 1;
    for (const d of stats.dailyBreakdown) {
      const sum = d.completedOnTime + d.completedLate + d.pending;
      if (sum > max) max = sum;
    }
    return max;
  }, [stats.dailyBreakdown]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-2xl text-[#1F2937] tracking-tight">
            Desempenho
          </h1>
          <p className="text-xs text-[#4B5563] mt-0.5">
            Dados reais registrados neste dispositivo
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#FFEDD5] rounded-2xl w-full sm:w-56">
          <button
            type="button"
            onClick={() => setPeriodDays(7)}
            className={`min-h-[44px] rounded-xl text-xs font-bold transition-colors ${
              periodDays === 7
                ? 'bg-[#F97316] text-[#1F2937]'
                : 'text-[#374151] hover:text-[#1F2937]'
            }`}
          >
            7 dias
          </button>
          <button
            type="button"
            onClick={() => setPeriodDays(30)}
            className={`min-h-[44px] rounded-xl text-xs font-bold transition-colors ${
              periodDays === 30
                ? 'bg-[#F97316] text-[#1F2937]'
                : 'text-[#374151] hover:text-[#1F2937]'
            }`}
          >
            30 dias
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[#FFFFFF] rounded-2xl p-4 space-y-1">
          <span className="text-xs text-[#374151]">Cumprimento</span>
          <p className="font-display font-extrabold text-3xl text-[#C2410C] tabular-nums">
            {stats.completionRatePercent}%
          </p>
          <p className="text-[11px] text-[#4B5563] tabular-nums">
            {stats.completedTotal} de {stats.totalOccurrences} ocorrências
          </p>
        </div>

        <div className="bg-[#FFFFFF] rounded-2xl p-4 space-y-1">
          <span className="text-xs text-[#374151]">Concluídas</span>
          <p className="font-display font-extrabold text-3xl text-[#1F2937] tabular-nums">
            {stats.completedTotal}
          </p>
          <p className="text-[11px] text-[#4B5563] tabular-nums">
            {stats.completedOnTime} no dia · {stats.completedLate} tardia(s)
          </p>
        </div>

        <div className="bg-[#FFFFFF] rounded-2xl p-4 space-y-1">
          <span className="text-xs text-[#374151]">Pendentes / atrasadas</span>
          <p className="font-display font-extrabold text-3xl text-[#1F2937] tabular-nums">
            {stats.pendingNotCompleted}
          </p>
          <p className="text-[11px] text-[#4B5563]">
            Sem apagar pendências anteriores
          </p>
        </div>

        <div className="bg-[#FFFFFF] rounded-2xl p-4 space-y-1">
          <span className="text-xs text-[#374151]">Adiamentos</span>
          <p className="font-display font-extrabold text-3xl text-[#1F2937] tabular-nums">
            {stats.totalReschedules}
          </p>
          <p className="text-[11px] text-[#4B5563] tabular-nums">
            Em {stats.rescheduledOccurrences} ocorrência(s)
          </p>
        </div>
      </div>

      {/* Bar Chart */}
      <section className="bg-[#FFFFFF] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-display font-extrabold text-base text-[#1F2937]">
            Evolução dos últimos {periodDays} dias
          </h2>
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#374151]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#F97316]" aria-hidden="true" />
              No dia
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-400" aria-hidden="true" />
              Tardia
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#9CA3AF]" aria-hidden="true" />
              Pendente
            </span>
          </div>
        </div>

        {stats.totalOccurrences === 0 ? (
          <div className="py-10 text-center text-xs text-[#4B5563]">
            Ainda não há ocorrências programadas neste período de {periodDays} dias.
          </div>
        ) : (
          <div className="pt-2">
            <div
              className={`grid items-end gap-1.5 h-44 ${
                periodDays === 7 ? 'grid-cols-7' : 'grid-cols-15 sm:grid-cols-30'
              }`}
              style={
                periodDays === 30
                  ? { gridTemplateColumns: 'repeat(30, minmax(0, 1fr))' }
                  : undefined
              }
            >
              {stats.dailyBreakdown.map((day) => {
                const total =
                  day.completedOnTime + day.completedLate + day.pending;
                const heightPct =
                  total > 0 ? Math.max(8, Math.round((total / maxDailyTotal) * 100)) : 4;
                const onTimePct =
                  total > 0 ? (day.completedOnTime / total) * 100 : 0;
                const latePct =
                  total > 0 ? (day.completedLate / total) * 100 : 0;
                const pendingPct = total > 0 ? (day.pending / total) * 100 : 0;

                return (
                  <div
                    key={day.dateKey}
                    className="h-full flex flex-col items-center justify-end gap-1.5"
                    title={`${day.label}: ${day.completedOnTime} no dia, ${day.completedLate} tardia(s), ${day.pending} pendente(s), ${day.rescheduled} reagendada(s)`}
                  >
                    <div
                      className="w-full max-w-[26px] rounded-t-md overflow-hidden flex flex-col-reverse bg-[#FFEDD5]"
                      style={{ height: `${heightPct}%` }}
                    >
                      {total === 0 ? (
                        <div className="w-full h-full bg-[#FFEDD5]" />
                      ) : (
                        <>
                          {onTimePct > 0 && (
                            <div
                              className="w-full bg-[#F97316]"
                              style={{ height: `${onTimePct}%` }}
                            />
                          )}
                          {latePct > 0 && (
                            <div
                              className="w-full bg-amber-400"
                              style={{ height: `${latePct}%` }}
                            />
                          )}
                          {pendingPct > 0 && (
                            <div
                              className="w-full bg-[#9CA3AF]"
                              style={{ height: `${pendingPct}%` }}
                            />
                          )}
                        </>
                      )}
                    </div>
                    {periodDays === 7 && (
                      <span className="text-[10px] text-[#374151] tabular-nums whitespace-nowrap">
                        {day.label}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            {periodDays === 30 && (
              <div className="flex justify-between text-[10px] text-[#4B5563] pt-2 tabular-nums">
                <span>{stats.dailyBreakdown[0]?.label}</span>
                <span>
                  {stats.dailyBreakdown[Math.floor(stats.dailyBreakdown.length / 2)]?.label}
                </span>
                <span>
                  {stats.dailyBreakdown[stats.dailyBreakdown.length - 1]?.label}
                </span>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Transparent Calculation Explanation */}
      <section className="bg-[#FFEDD5] rounded-2xl p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#C2410C] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1.5 text-xs text-[#374151] leading-relaxed">
          <p className="font-bold text-[#1F2937]">Como os percentuais são calculados</p>
          <p>
            A taxa de cumprimento divide o total de ocorrências concluídas (no
            dia ou tardias) pelo total de ocorrências programadas nos últimos{' '}
            {periodDays} dias ({stats.completedTotal} ÷ {stats.totalOccurrences} ={' '}
            {stats.completionRatePercent}%).
          </p>
          <p>
            Reagendamentos atualizam a ocorrência existente em vez de criar uma
            tarefa extra. Pendências de dias anteriores permanecem visíveis até
            serem concluídas (registradas como tardias) ou reagendadas.
          </p>
        </div>
      </section>
    </div>
  );
};
