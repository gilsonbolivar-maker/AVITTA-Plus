import { AlertCircle, Camera, Clock, FileText, X } from 'lucide-react';
import React, { useState } from 'react';
import { SeriesInput, useAvitta } from '../context/AvittaContext';
import {
  formatDateBR,
  toLocalDateKey,
  WEEKDAY_NAMES_SHORT,
} from '../domain/scheduleEngine';
import type {
  PriorityLevel,
  RecurrenceType,
  ResolvedOccurrence,
  RoutineSeries,
} from '../types/avitta';

interface TaskFormModalProps {
  onClose: () => void;
  editingSeries?: RoutineSeries;
  pivotOccurrence?: ResolvedOccurrence;
}

export const TaskFormModal: React.FC<TaskFormModalProps> = ({
  onClose,
  editingSeries,
  pivotOccurrence,
}) => {
  const { createSeries, updateSeriesWithScope, todayKey, settings } = useAvitta();

  const initialDate =
    pivotOccurrence?.scheduledDate ?? editingSeries?.startDate ?? todayKey;
  const initialTime =
    pivotOccurrence?.scheduledTime ?? editingSeries?.time ?? '09:00';

  const [title, setTitle] = useState(
    pivotOccurrence?.title ?? editingSeries?.title ?? ''
  );
  const [description, setDescription] = useState(
    pivotOccurrence?.description ?? editingSeries?.description ?? ''
  );
  const [startDate, setStartDate] = useState(initialDate);
  const [time, setTime] = useState(initialTime);
  const [durationMinutes, setDurationMinutes] = useState(
    pivotOccurrence?.durationMinutes ?? editingSeries?.durationMinutes ?? 20
  );
  const [priority, setPriority] = useState<PriorityLevel>(
    pivotOccurrence?.priority ?? editingSeries?.priority ?? 'media'
  );
  const [reminderAtTime, setReminderAtTime] = useState(
    pivotOccurrence?.reminderAtTime ??
      editingSeries?.reminderAtTime ??
      settings.reminderAtTimeGlobal
  );
  const [reminder10MinBefore, setReminder10MinBefore] = useState(
    pivotOccurrence?.reminder10MinBefore ??
      editingSeries?.reminder10MinBefore ??
      settings.reminder10MinBeforeGlobal
  );
  const [recurrenceType, setRecurrenceType] = useState<RecurrenceType>(
    editingSeries?.recurrenceType ?? 'once'
  );
  const [weekdays, setWeekdays] = useState<number[]>(
    editingSeries?.weekdays && editingSeries.weekdays.length > 0
      ? editingSeries.weekdays
      : [new Date().getDay()]
  );

  const initialRules =
    pivotOccurrence?.evidenceRules ??
    editingSeries?.evidenceRules ?? {
      requirePhoto: true,
      requireText: false,
      requireMinTime: false,
      minMinutes: 15,
    };

  const [requirePhoto, setRequirePhoto] = useState(initialRules.requirePhoto);
  const [requireText, setRequireText] = useState(initialRules.requireText);
  const [requireMinTime, setRequireMinTime] = useState(
    initialRules.requireMinTime
  );
  const [minMinutes, setMinMinutes] = useState(initialRules.minMinutes || 10);

  const isRecurringEdit =
    Boolean(pivotOccurrence) &&
    Boolean(editingSeries) &&
    editingSeries!.recurrenceType !== 'once';

  const [editScope, setEditScope] = useState<'single' | 'future'>('single');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const toggleWeekday = (dayIdx: number) => {
    setWeekdays((prev) =>
      prev.includes(dayIdx)
        ? prev.filter((d) => d !== dayIdx)
        : [...prev, dayIdx].sort((a, b) => a - b)
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Informe um título para o compromisso.');
      return;
    }

    if (!requirePhoto && !requireText && !requireMinTime) {
      setError(
        'Selecione pelo menos uma forma de evidência obrigatória (foto, observação ou tempo mínimo).'
      );
      return;
    }

    if (recurrenceType === 'weekly' && weekdays.length === 0) {
      setError('Selecione pelo menos um dia da semana para a recorrência.');
      return;
    }

    if (durationMinutes < 1 || durationMinutes > 720) {
      setError('A duração prevista deve estar entre 1 e 720 minutos.');
      return;
    }

    if (requireMinTime && (minMinutes < 1 || minMinutes > 720)) {
      setError('O tempo mínimo deve estar entre 1 e 720 minutos.');
      return;
    }

    const input: SeriesInput = {
      title: title.trim(),
      description: description.trim() || undefined,
      startDate: startDate || toLocalDateKey(new Date()),
      time: time || '09:00',
      durationMinutes: Number(durationMinutes),
      priority,
      reminderAtTime,
      reminder10MinBefore,
      evidenceRules: {
        requirePhoto,
        requireText,
        requireMinTime,
        minMinutes: Number(minMinutes) || 1,
      },
      recurrenceType,
      weekdays,
    };

    setSaving(true);
    try {
      if (editingSeries) {
        await updateSeriesWithScope(
          editingSeries.id,
          input,
          isRecurringEdit ? editScope : 'future',
          pivotOccurrence
        );
      } else {
        await createSeries(input);
      }
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro ao salvar compromisso.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div className="w-full sm:max-w-lg bg-[#FFFFFF] border border-[#FED7AA] rounded-t-3xl sm:rounded-3xl max-h-[92dvh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#FED7AA] shrink-0">
          <h2
            id="task-modal-title"
            className="font-display font-extrabold text-lg text-[#1F2937]"
          >
            {editingSeries ? 'Editar compromisso' : 'Novo compromisso'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-[#FFEDD5] hover:bg-[#FFEDD5] text-[#374151] flex items-center justify-center"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-5 py-4 space-y-5">
          {isRecurringEdit && (
            <div className="bg-[#FFFFFF] rounded-2xl p-3.5 space-y-2">
              <p className="text-xs font-semibold text-[#C2410C]">
                Compromisso recorrente — o que deseja alterar?
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setEditScope('single')}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                    editScope === 'single'
                      ? 'bg-[#F97316] text-[#1F2937]'
                      : 'bg-[#FFEDD5] text-[#1F2937]'
                  }`}
                >
                  Só esta ocorrência
                </button>
                <button
                  type="button"
                  onClick={() => setEditScope('future')}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                    editScope === 'future'
                      ? 'bg-[#F97316] text-[#1F2937]'
                      : 'bg-[#FFEDD5] text-[#1F2937]'
                  }`}
                >
                  Esta e as próximas
                </button>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="task-title" className="block text-xs font-semibold text-[#374151]">
              O que você decidiu fazer?
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex.: Caminhada, Estudar módulo 2, Beber água"
              className="w-full min-h-[46px] rounded-xl bg-[#FFEDD5] border border-[#FED7AA] focus:border-[#F97316] focus:outline-none px-3.5 text-sm text-[#1F2937] placeholder:text-[#4B5563]"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="task-desc" className="block text-xs font-semibold text-[#374151]">
              Descrição (opcional)
            </label>
            <textarea
              id="task-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalhes ou critério pessoal para cumprir bem"
              className="w-full rounded-xl bg-[#FFEDD5] border border-[#FED7AA] focus:border-[#F97316] focus:outline-none p-3 text-sm text-[#1F2937] placeholder:text-[#4B5563]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="task-date" className="block text-xs font-semibold text-[#374151]">
                Data ({formatDateBR(startDate)})
              </label>
              <input
                id="task-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full min-h-[46px] rounded-xl bg-[#FFEDD5] border border-[#FED7AA] focus:border-[#F97316] focus:outline-none px-3 text-sm text-[#1F2937] tabular-nums"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="task-time" className="block text-xs font-semibold text-[#374151]">
                Horário (24h)
              </label>
              <input
                id="task-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full min-h-[46px] rounded-xl bg-[#FFEDD5] border border-[#FED7AA] focus:border-[#F97316] focus:outline-none px-3 text-sm text-[#1F2937] tabular-nums"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="task-duration" className="block text-xs font-semibold text-[#374151]">
                Duração prevista (min)
              </label>
              <input
                id="task-duration"
                type="number"
                min={1}
                max={720}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full min-h-[46px] rounded-xl bg-[#FFEDD5] border border-[#FED7AA] focus:border-[#F97316] focus:outline-none px-3 text-sm text-[#1F2937] tabular-nums"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-[#374151]">
                Prioridade
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(['alta', 'media', 'baixa'] as PriorityLevel[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`min-h-[46px] rounded-xl text-xs font-semibold capitalize transition-colors ${
                      priority === p
                        ? 'bg-[#F97316] text-[#1F2937]'
                        : 'bg-[#FFEDD5] text-[#374151] hover:text-[#1F2937]'
                    }`}
                  >
                    {p === 'media' ? 'Média' : p.charAt(0).toUpperCase() + p.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {(!isRecurringEdit || editScope === 'future') && (
            <div className="bg-[#FFFFFF] rounded-2xl p-4 space-y-3">
              <span className="block text-xs font-semibold text-[#1F2937]">
                Repetição
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'once', label: 'Única' },
                    { id: 'daily', label: 'Diária' },
                    { id: 'weekly', label: 'Dias da semana' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRecurrenceType(opt.id)}
                    className={`min-h-[44px] px-2 rounded-xl text-xs font-semibold transition-colors ${
                      recurrenceType === opt.id
                        ? 'bg-[#F97316] text-[#1F2937]'
                        : 'bg-[#FFEDD5] text-[#374151] hover:text-[#1F2937]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {recurrenceType === 'weekly' && (
                <div className="pt-1 space-y-2">
                  <span className="block text-xs text-[#374151]">
                    Escolha os dias da semana:
                  </span>
                  <div className="grid grid-cols-7 gap-1.5">
                    {WEEKDAY_NAMES_SHORT.map((name, idx) => {
                      const active = weekdays.includes(idx);
                      return (
                        <button
                          key={name}
                          type="button"
                          onClick={() => toggleWeekday(idx)}
                          aria-pressed={active}
                          className={`min-h-[44px] rounded-xl text-xs font-bold transition-colors ${
                            active
                              ? 'bg-[#F97316] text-[#1F2937]'
                              : 'bg-[#FFEDD5] text-[#4B5563] hover:text-[#1F2937]'
                          }`}
                        >
                          {name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="bg-[#FFFFFF] rounded-2xl p-4 space-y-3">
            <div>
              <span className="block text-xs font-semibold text-[#1F2937]">
                Evidência obrigatória (selecione ao menos 1)
              </span>
              <span className="block text-[11px] text-[#374151] mt-0.5">
                Nenhuma tarefa poderá ser concluída sem cumprir todas as opções marcadas.
              </span>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setRequirePhoto((v) => !v)}
                aria-pressed={requirePhoto}
                className={`w-full min-h-[46px] px-3.5 rounded-xl flex items-center justify-between text-sm font-medium transition-colors ${
                  requirePhoto
                    ? 'bg-[#F97316] text-[#1F2937] font-bold'
                    : 'bg-[#FFEDD5] text-[#374151]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Camera className="w-4 h-4" aria-hidden="true" />
                  Foto pela câmera
                </span>
                <span className="text-xs">{requirePhoto ? 'Obrigatória' : 'Opcional'}</span>
              </button>

              <button
                type="button"
                onClick={() => setRequireText((v) => !v)}
                aria-pressed={requireText}
                className={`w-full min-h-[46px] px-3.5 rounded-xl flex items-center justify-between text-sm font-medium transition-colors ${
                  requireText
                    ? 'bg-[#F97316] text-[#1F2937] font-bold'
                    : 'bg-[#FFEDD5] text-[#374151]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  Observação em texto
                </span>
                <span className="text-xs">{requireText ? 'Obrigatória' : 'Opcional'}</span>
              </button>

              <div className="bg-[#FFEDD5] rounded-xl p-2 space-y-2">
                <button
                  type="button"
                  onClick={() => setRequireMinTime((v) => !v)}
                  aria-pressed={requireMinTime}
                  className={`w-full min-h-[44px] px-3 rounded-lg flex items-center justify-between text-sm font-medium transition-colors ${
                    requireMinTime
                      ? 'bg-[#F97316] text-[#1F2937] font-bold'
                      : 'text-[#374151]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Clock className="w-4 h-4" aria-hidden="true" />
                    Tempo mínimo cronometrado
                  </span>
                  <span className="text-xs">
                    {requireMinTime ? 'Obrigatório' : 'Opcional'}
                  </span>
                </button>

                {requireMinTime && (
                  <div className="flex items-center justify-between px-2 pb-1 gap-3">
                    <label htmlFor="min-time-input" className="text-xs text-[#374151]">
                      Mínimo de minutos:
                    </label>
                    <input
                      id="min-time-input"
                      type="number"
                      min={1}
                      max={720}
                      value={minMinutes}
                      onChange={(e) => setMinMinutes(Number(e.target.value))}
                      className="w-24 min-h-[44px] rounded-lg bg-[#FFFFFF] border border-[#FED7AA] px-3 text-sm text-[#1F2937] tabular-nums text-right"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="bg-[#FFFFFF] rounded-2xl p-4 space-y-2.5">
            <span className="block text-xs font-semibold text-[#1F2937]">
              Lembretes no aplicativo
            </span>
            <label className="min-h-[44px] flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-sm text-[#1F2937]">No horário programado</span>
              <input
                type="checkbox"
                checked={reminderAtTime}
                onChange={(e) => setReminderAtTime(e.target.checked)}
                className="w-5 h-5 accent-[#F97316]"
              />
            </label>
            <label className="min-h-[44px] flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-sm text-[#1F2937]">10 minutos antes</span>
              <input
                type="checkbox"
                checked={reminder10MinBefore}
                onChange={(e) => setReminder10MinBefore(e.target.checked)}
                className="w-5 h-5 accent-[#F97316]"
              />
            </label>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-2xl bg-red-50 border border-red-400/50 p-3.5 flex items-start gap-2.5 text-xs text-red-800"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-2 pb-safe flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[48px] rounded-2xl bg-[#FFEDD5] hover:bg-[#FFEDD5] text-[#1F2937] font-semibold text-sm"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 min-h-[48px] rounded-2xl bg-[#F97316] hover:bg-[#EA580C] text-[#1F2937] font-bold text-sm disabled:opacity-60"
            >
              {saving ? 'Salvando...' : editingSeries ? 'Salvar alterações' : 'Criar compromisso'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
