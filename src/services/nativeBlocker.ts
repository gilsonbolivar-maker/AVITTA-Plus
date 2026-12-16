import { Capacitor, registerPlugin } from '@capacitor/core';
import {
  addDaysToKey,
  getScheduledTimestamp,
  resolveAllPendingUpToNow,
  resolveOccurrencesInRange,
  toLocalDateKey,
} from '../domain/scheduleEngine';
import type { AppSettings, OccurrenceRecord, RoutineSeries } from '../types/avitta';

/**
 * Bloqueio REAL no APK Android (serviço de Acessibilidade).
 * No navegador/PWA nada disso roda: o app continua só simulando.
 */

export interface BlockerWindow {
  /** Início da tarefa (ms). A partir daqui, as distrações ficam bloqueadas. */
  start: number;
  /** Fim da saída de emergência (ms). 0 = sem saída ativa. */
  exitUntil: number;
  title: string;
}

interface AvittaBlockerPlugin {
  sync(options: {
    enabled: boolean;
    distractions: string[];
    windows: BlockerWindow[];
  }): Promise<void>;
  getStatus(): Promise<{ serviceEnabled: boolean }>;
  openAccessibilitySettings(): Promise<void>;
  consumeOpenDisciplineRequest(): Promise<{ requested: boolean }>;
}

const AvittaBlocker = registerPlugin<AvittaBlockerPlugin>('AvittaBlocker');

/** Quantos dias à frente o Android já recebe (para bloquear mesmo com o AVITTA fechado). */
export const BLOCKER_LOOKAHEAD_DAYS = 7;
const MAX_WINDOWS = 500;

export function isNativeAndroid(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

/**
 * Monta as janelas de bloqueio: todas as tarefas não concluídas, vencidas ou
 * dos próximos dias. O Android bloqueia quando start <= agora e não há saída ativa.
 */
export function buildBlockerWindows(
  series: RoutineSeries[],
  occurrences: OccurrenceRecord[],
  nowMs: number
): BlockerWindow[] {
  const todayKey = toLocalDateKey(new Date(nowMs));
  const pastDue = resolveAllPendingUpToNow(series, occurrences, nowMs);
  const upcoming = resolveOccurrencesInRange(
    series,
    occurrences,
    todayKey,
    addDaysToKey(todayKey, BLOCKER_LOOKAHEAD_DAYS),
    nowMs
  );

  const byId = new Map<string, BlockerWindow>();
  for (const occ of [...pastDue, ...upcoming]) {
    if (occ.status === 'completed' || byId.has(occ.id)) continue;
    byId.set(occ.id, {
      start: getScheduledTimestamp(occ.scheduledDate, occ.scheduledTime),
      exitUntil: occ.emergencyExitUntil ?? 0,
      title: occ.title,
    });
  }
  return [...byId.values()].sort((a, b) => a.start - b.start).slice(0, MAX_WINDOWS);
}

export async function syncNativeBlocker(
  series: RoutineSeries[],
  occurrences: OccurrenceRecord[],
  settings: AppSettings,
  nowMs = Date.now()
): Promise<void> {
  if (!isNativeAndroid()) return;
  await AvittaBlocker.sync({
    enabled: settings.disciplineSimulationEnabled,
    distractions: settings.distractions,
    windows: buildBlockerWindows(series, occurrences, nowMs),
  });
}

export async function getNativeBlockerStatus(): Promise<{ serviceEnabled: boolean } | null> {
  if (!isNativeAndroid()) return null;
  try {
    return await AvittaBlocker.getStatus();
  } catch {
    return null;
  }
}

export async function openNativeAccessibilitySettings(): Promise<void> {
  if (!isNativeAndroid()) return;
  await AvittaBlocker.openAccessibilitySettings();
}

/** O usuário tocou em "Abrir AVITTA" na tela de bloqueio? */
export async function consumeOpenDisciplineRequest(): Promise<boolean> {
  if (!isNativeAndroid()) return false;
  try {
    return (await AvittaBlocker.consumeOpenDisciplineRequest()).requested;
  } catch {
    return false;
  }
}
