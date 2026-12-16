import { X } from 'lucide-react';
import React, { useState } from 'react';
import { useAvitta } from '../context/AvittaContext';
import { buildQuickSeriesInput, RepeatChoice } from '../domain/quickTask';

/**
 * Nova tarefa do Modo simples: só 3 perguntas (o quê, que horas, repetir?).
 * Todo o resto usa padrões prontos: 20 min, prioridade média, lembretes
 * ligados e foto como prova. Quem quiser ajustar abre o formulário completo.
 */

const REPEAT_OPTIONS: Array<{ id: RepeatChoice; label: string }> = [
  { id: 'hoje', label: 'Só hoje' },
  { id: 'todo_dia', label: 'Todo dia' },
  { id: 'dias_uteis', label: 'Seg a sex' },
];

function nextRoundTime(nowMs: number): string {
  const d = new Date(nowMs);
  d.setMinutes(d.getMinutes() + 30 - (d.getMinutes() % 30), 0, 0);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

interface QuickTaskModalProps {
  onClose: () => void;
  onOpenFullForm: () => void;
}

export const QuickTaskModal: React.FC<QuickTaskModalProps> = ({
  onClose,
  onOpenFullForm,
}) => {
  const { createSeries, todayKey, nowMs, settings } = useAvitta();
  const [title, setTitle] = useState('');
  const [time, setTime] = useState(() => nextRoundTime(nowMs));
  const [repeat, setRepeat] = useState<RepeatChoice>('hoje');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!title.trim()) {
      setError('Escreva o que você vai fazer.');
      return;
    }
    setSaving(true);
    try {
      await createSeries(
        buildQuickSeriesInput({
          title,
          time: time || '09:00',
          repeat,
          todayKey,
          reminderAtTime: settings.reminderAtTimeGlobal,
          reminder10MinBefore: settings.reminder10MinBeforeGlobal,
        })
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar a tarefa.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-task-title"
    >
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="w-full sm:max-w-md bg-[#1A1C21] border border-[#353941] rounded-t-3xl sm:rounded-3xl p-5 space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2
            id="quick-task-title"
            className="font-display font-extrabold text-xl text-white"
          >
            Nova tarefa
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-[#22252B] text-white flex items-center justify-center"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <label className="block space-y-2">
          <span className="text-sm font-bold text-white">1. O que você vai fazer?</span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex.: Caminhar 20 minutos"
            autoFocus
            maxLength={80}
            className="w-full min-h-[52px] rounded-2xl bg-[#22252B] border border-[#353941] px-4 text-base text-white placeholder:text-[#6B7280] focus:outline-none focus:border-[#D7FF3F]"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-bold text-white">2. Que horas?</span>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full min-h-[52px] rounded-2xl bg-[#22252B] border border-[#353941] px-4 text-base text-white focus:outline-none focus:border-[#D7FF3F]"
          />
        </label>

        <fieldset className="space-y-2">
          <legend className="text-sm font-bold text-white mb-2">3. Repetir?</legend>
          <div className="grid grid-cols-3 gap-2">
            {REPEAT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRepeat(opt.id)}
                aria-pressed={repeat === opt.id}
                className={`min-h-[52px] rounded-2xl text-sm font-bold transition-colors ${
                  repeat === opt.id
                    ? 'bg-[#D7FF3F] text-[#111111]'
                    : 'bg-[#22252B] text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </fieldset>

        <p className="text-xs text-[#A8B0BC]">
          Você recebe lembrete e conclui com uma foto.
        </p>

        {error && (
          <p role="alert" className="text-sm font-semibold text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full min-h-[56px] rounded-2xl bg-[#D7FF3F] text-[#111111] font-extrabold text-base active:scale-[0.99] transition-transform disabled:opacity-60"
        >
          {saving ? 'Salvando...' : 'Salvar tarefa'}
        </button>

        <button
          type="button"
          onClick={onOpenFullForm}
          className="w-full min-h-[44px] text-xs font-semibold text-[#A8B0BC] underline"
        >
          Mais opções (duração, prioridade, tipo de prova)
        </button>
      </form>
    </div>
  );
};
