import {
  Calendar,
  CalendarClock,
  Edit3,
  Play,
  Plus,
  Repeat,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useAvitta } from '../context/AvittaContext';
import { describeEvidenceRequirements } from '../domain/evidenceRules';
import {
  addDaysToKey,
  formatDateBR,
  parseLocalDateKey,
  resolveOccurrencesInRange,
  WEEKDAY_NAMES_FULL,
  WEEKDAY_NAMES_SHORT,
} from '../domain/scheduleEngine';
import type { ResolvedOccurrence, RoutineSeries } from '../types/avitta';
import { RescheduleModal } from './RescheduleModal';
import { TaskFormModal } from './TaskFormModal';

export const RotinaView: React.FC = () => {
  const {
    series,
    occurrences,
    nowMs,
    todayKey,
    setOverlay,
    deleteWithScope,
  } = useAvitta();

  const [subView, setSubView] = useState<'agenda' | 'compromissos'>('agenda');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingTarget, setEditingTarget] = useState<{
    series: RoutineSeries;
    pivot?: ResolvedOccurrence;
  } | null>(null);
  const [reschedulingOcc, setReschedulingOcc] =
    useState<ResolvedOccurrence | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    series: RoutineSeries;
    pivot?: ResolvedOccurrence;
  } | null>(null);

  const rangeEndKey = useMemo(() => addDaysToKey(todayKey, 21), [todayKey]);

  const upcomingOccurrences = useMemo(
    () =>
      resolveOccurrencesInRange(
        series,
        occurrences,
        todayKey,
        rangeEndKey,
        nowMs
      ),
    [series, occurrences, todayKey, rangeEndKey, nowMs]
  );

  const groupedByDate = useMemo(() => {
    const groups = new Map<string, ResolvedOccurrence[]>();
    for (const occ of upcomingOccurrences) {
      const list = groups.get(occ.scheduledDate) ?? [];
      list.push(occ);
      groups.set(occ.scheduledDate, list);
    }
    return Array.from(groups.entries());
  }, [upcomingOccurrences]);

  const seriesMap = useMemo(
    () => new Map(series.map((s) => [s.id, s])),
    [series]
  );

  const formatRecurrenceLabel = (s: RoutineSeries): string => {
    if (s.recurrenceType === 'once') {
      return `Única em ${formatDateBR(s.startDate)}`;
    }
    if (s.recurrenceType === 'daily') {
      return 'Todos os dias';
    }
    const days = s.weekdays.map((d) => WEEKDAY_NAMES_SHORT[d]).join(', ');
    return `Semanal (${days})`;
  };

  const formatDayHeader = (dateKey: string): string => {
    const dt = parseLocalDateKey(dateKey);
    const weekday = WEEKDAY_NAMES_FULL[dt.getDay()];
    const br = formatDateBR(dateKey);
    if (dateKey === todayKey) return `Hoje · ${weekday} (${br})`;
    if (dateKey === addDaysToKey(todayKey, 1))
      return `Amanhã · ${weekday} (${br})`;
    return `${weekday} · ${br}`;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-2xl text-[#1F2937] tracking-tight">
            Minha rotina
          </h1>
          <p className="text-xs text-[#4B5563] mt-0.5">
            Agenda interna do AVITTA em horário local (24h)
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="min-h-[46px] px-4 rounded-2xl bg-[#F97316] hover:bg-[#EA580C] text-[#1F2937] font-bold text-sm flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
        >
          <Plus className="w-5 h-5" aria-hidden="true" />
          Novo compromisso
        </button>
      </div>

      {/* Segmented filter */}
      <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#FFEDD5] rounded-2xl">
        <button
          type="button"
          onClick={() => setSubView('agenda')}
          className={`min-h-[44px] rounded-xl text-xs font-bold transition-colors ${
            subView === 'agenda'
              ? 'bg-[#F97316] text-[#1F2937]'
              : 'text-[#374151] hover:text-[#1F2937]'
          }`}
        >
          Próximos 21 dias ({upcomingOccurrences.length})
        </button>
        <button
          type="button"
          onClick={() => setSubView('compromissos')}
          className={`min-h-[44px] rounded-xl text-xs font-bold transition-colors ${
            subView === 'compromissos'
              ? 'bg-[#F97316] text-[#1F2937]'
              : 'text-[#374151] hover:text-[#1F2937]'
          }`}
        >
          Séries e regras ({series.length})
        </button>
      </div>

      {subView === 'agenda' ? (
        groupedByDate.length === 0 ? (
          <div className="bg-[#FFFFFF] rounded-2xl p-6 text-center space-y-3">
            <Calendar
              className="w-8 h-8 text-[#C2410C] mx-auto"
              aria-hidden="true"
            />
            <p className="font-display font-extrabold text-base text-[#1F2937]">
              Nenhum compromisso nos próximos dias
            </p>
            <p className="text-xs text-[#374151]">
              Toque em &ldquo;Novo compromisso&rdquo; para agendar uma tarefa única,
              diária ou em dias específicos da semana.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {groupedByDate.map(([dateKey, items]) => (
              <section key={dateKey} className="space-y-2.5">
                <h2 className="font-display font-extrabold text-sm text-[#C2410C] px-1">
                  {formatDayHeader(dateKey)}
                </h2>
                <div className="space-y-3">
                  {items.map((occ) => {
                    const parentSeries = seriesMap.get(occ.seriesId);
                    return (
                      <div
                        key={occ.id}
                        className="bg-[#FFFFFF] rounded-2xl p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#374151] tabular-nums">
                              <span className="font-bold text-[#C2410C]">
                                {occ.scheduledTime}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{occ.durationMinutes} min</span>
                              <span aria-hidden="true">·</span>
                              <span className="capitalize">
                                Prioridade {occ.priority === 'media' ? 'média' : occ.priority}
                              </span>
                              {occ.isRescheduled && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-amber-800">
                                    Movida de {formatDateBR(occ.originalDate)} às{' '}
                                    {occ.originalTime}
                                  </span>
                                </>
                              )}
                            </div>

                            <h3 className="font-display font-extrabold text-base text-[#1F2937]">
                              {occ.title}
                            </h3>

                            <p className="text-xs text-[#4B5563]">
                              {describeEvidenceRequirements(occ.evidenceRules)}
                              {occ.status === 'completed'
                                ? occ.isLate
                                  ? ' · Concluída tardia'
                                  : ' · Concluída'
                                : ''}
                            </p>
                          </div>
                        </div>

                        {occ.status !== 'completed' && (
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setOverlay({
                                  type: 'execucao',
                                  occurrenceId: occ.id,
                                })
                              }
                              className="min-h-[44px] px-3.5 rounded-xl bg-[#F97316] text-[#1F2937] font-bold text-xs flex items-center gap-1.5"
                            >
                              <Play className="w-4 h-4" aria-hidden="true" />
                              Executar
                            </button>
                            <button
                              type="button"
                              onClick={() => setReschedulingOcc(occ)}
                              className="min-h-[44px] px-3.5 rounded-xl bg-[#FFEDD5] hover:bg-[#FED7AA] text-[#1F2937] font-semibold text-xs flex items-center gap-1.5"
                            >
                              <CalendarClock className="w-4 h-4" aria-hidden="true" />
                              Reagendar
                            </button>
                            {parentSeries && (
                              <button
                                type="button"
                                onClick={() =>
                                  setEditingTarget({
                                    series: parentSeries,
                                    pivot: occ,
                                  })
                                }
                                className="min-h-[44px] px-3 rounded-xl bg-[#FFEDD5] hover:bg-[#FED7AA] text-[#374151] hover:text-[#1F2937] font-semibold text-xs flex items-center gap-1.5"
                              >
                                <Edit3 className="w-4 h-4" aria-hidden="true" />
                                Editar
                              </button>
                            )}
                            {parentSeries && (
                              <button
                                type="button"
                                onClick={() =>
                                  setDeleteTarget({
                                    series: parentSeries,
                                    pivot: occ,
                                  })
                                }
                                aria-label={`Excluir ${occ.title}`}
                                className="min-h-[44px] min-w-[44px] rounded-xl bg-[#FFEDD5] hover:bg-red-50 text-[#374151] hover:text-red-700 flex items-center justify-center"
                              >
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            )}
                            {occ.isDueNow && (
                              <button
                                type="button"
                                onClick={() =>
                                  setOverlay({
                                    type: 'disciplina',
                                    focusOccurrenceId: occ.id,
                                  })
                                }
                                className="min-h-[44px] px-3 rounded-xl bg-[#FFEDD5] text-[#C2410C] font-semibold text-xs flex items-center gap-1.5"
                              >
                                <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                                Disciplina
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )
      ) : series.length === 0 ? (
        <div className="bg-[#FFFFFF] rounded-2xl p-6 text-center space-y-2">
          <Repeat className="w-8 h-8 text-[#C2410C] mx-auto" aria-hidden="true" />
          <p className="font-display font-extrabold text-base text-[#1F2937]">
            Nenhum compromisso cadastrado
          </p>
          <p className="text-xs text-[#374151]">
            Crie sua primeira rotina clicando em &ldquo;Novo compromisso&rdquo;.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {series.map((s) => (
            <div key={s.id} className="bg-[#FFFFFF] rounded-2xl p-4 space-y-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#C2410C] tabular-nums">
                  <span className="font-bold">{s.time}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatRecurrenceLabel(s)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{s.durationMinutes} min</span>
                  {s.endDate && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#4B5563]">
                        Até {formatDateBR(s.endDate)}
                      </span>
                    </>
                  )}
                </div>
                <h3 className="font-display font-extrabold text-base text-[#1F2937]">
                  {s.title}
                </h3>
                {s.description && (
                  <p className="text-xs text-[#374151]">{s.description}</p>
                )}
                <p className="text-xs text-[#4B5563]">
                  Evidência: {describeEvidenceRequirements(s.evidenceRules)} ·
                  Início em {formatDateBR(s.startDate)}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingTarget({ series: s })}
                  className="min-h-[44px] flex-1 px-3.5 rounded-xl bg-[#FFEDD5] hover:bg-[#FED7AA] text-[#1F2937] font-semibold text-xs flex items-center justify-center gap-1.5"
                >
                  <Edit3 className="w-4 h-4" aria-hidden="true" />
                  Editar regra
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget({ series: s })}
                  className="min-h-[44px] px-4 rounded-xl bg-[#FFEDD5] hover:bg-red-50 text-red-700 font-semibold text-xs flex items-center justify-center gap-1.5"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreateModal && (
        <TaskFormModal onClose={() => setShowCreateModal(false)} />
      )}

      {editingTarget && (
        <TaskFormModal
          editingSeries={editingTarget.series}
          pivotOccurrence={editingTarget.pivot}
          onClose={() => setEditingTarget(null)}
        />
      )}

      {reschedulingOcc && (
        <RescheduleModal
          occurrence={reschedulingOcc}
          onClose={() => setReschedulingOcc(null)}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <div className="w-full sm:max-w-md bg-[#FFFFFF] border border-[#FED7AA] rounded-t-3xl sm:rounded-3xl p-5 space-y-4 pb-safe">
            <h3
              id="delete-modal-title"
              className="font-display font-extrabold text-lg text-[#1F2937]"
            >
              Excluir compromisso
            </h3>
            <p className="text-xs text-[#374151]">
              {deleteTarget.pivot && deleteTarget.series.recurrenceType !== 'once'
                ? `Escolha se deseja excluir apenas a ocorrência de ${formatDateBR(
                    deleteTarget.pivot.scheduledDate
                  )} ou esta e as próximas.`
                : `Deseja excluir "${deleteTarget.series.title}"?`}
            </p>

            <div className="space-y-2">
              {deleteTarget.pivot &&
                deleteTarget.series.recurrenceType !== 'once' && (
                  <>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteWithScope(
                          deleteTarget.series.id,
                          'single',
                          deleteTarget.pivot
                        );
                        setDeleteTarget(null);
                      }}
                      className="w-full min-h-[46px] rounded-xl bg-[#FFFFFF] hover:bg-[#FED7AA] text-[#1F2937] font-semibold text-sm"
                    >
                      Excluir só esta ocorrência
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteWithScope(
                          deleteTarget.series.id,
                          'future',
                          deleteTarget.pivot
                        );
                        setDeleteTarget(null);
                      }}
                      className="w-full min-h-[46px] rounded-xl bg-red-50 border border-red-400/50 text-red-800 font-semibold text-sm"
                    >
                      Excluir esta e as próximas
                    </button>
                  </>
                )}

              {(!deleteTarget.pivot ||
                deleteTarget.series.recurrenceType === 'once') && (
                <button
                  type="button"
                  onClick={async () => {
                    await deleteWithScope(deleteTarget.series.id, 'all');
                    setDeleteTarget(null);
                  }}
                  className="w-full min-h-[46px] rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm"
                >
                  Confirmar exclusão
                </button>
              )}

              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="w-full min-h-[46px] rounded-xl bg-[#FFEDD5] text-[#374151] font-semibold text-sm"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
