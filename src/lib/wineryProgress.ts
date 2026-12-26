import { zones, type ZoneId } from '../data/winery';

export interface Attempt {
  zone: ZoneId;
  answer: string;
  correct: boolean;
  at: number;
}

interface Season {
  attempts: Attempt[];
}

export interface Progress {
  year: string;
  seasons: Record<string, Season>;
}

export const initialProgress: Progress = { year: '2025', seasons: { '2025': { attempts: [] } } };
const key = 'winery-A17-v1';
const alternateKey = key + ':interactive';
const unavailable = 'Хранилище браузера недоступно. Прогресс сохранится только до перезагрузки.';

function isAttempt(value: unknown): value is Attempt {
  if (!value || typeof value !== 'object') return false;
  const entry = value as Partial<Attempt>;
  return zones.some(zone => zone.id === entry.zone) && typeof entry.answer === 'string'
    && typeof entry.correct === 'boolean' && Number.isFinite(entry.at);
}

function isSeason(value: unknown): value is Season {
  return !!value && typeof value === 'object' && 'attempts' in value
    && Array.isArray(value.attempts) && value.attempts.every(isAttempt);
}

function parseProgress(raw: string | null): Progress | null {
  if (raw === null) return initialProgress;
  try {
    const data = JSON.parse(raw);
    if (!data || !/^\d{4}$/.test(data.year)) return null;
    const year = String(data.year);
    if (data.seasons && typeof data.seasons === 'object' && !Array.isArray(data.seasons)) {
      if (!Object.values(data.seasons).every(isSeason)) return null;
      return { ...data, year };
    }
    // Запись одного сезона до разделения журнала по годам.
    if (isSeason(data)) return { year, seasons: { [year]: data } };
  } catch {
    return null;
  }
  return null;
}

export function loadProgress() {
  try {
    const progress = parseProgress(localStorage.getItem(key));
    if (progress) return { progress, storageKey: key, notice: '' };
    // Не перезаписываем неизвестный формат или оборванный JSON.
    const separate = parseProgress(localStorage.getItem(alternateKey));
    if (separate) return {
      progress: separate,
      storageKey: alternateKey,
      notice: 'Обнаружена запись другого формата. Новый журнал хранится отдельно.',
    };
  } catch {
    // В приватном режиме исключение может возникнуть уже при чтении.
  }
  return { progress: initialProgress, storageKey: '', notice: unavailable };
}

export function recordSeason(state: ReturnType<typeof loadProgress>, year: string, attempt?: Attempt) {
  const { storageKey, progress } = state;
  // При переключении вкладок учитываем попытки, добавленные в другой вкладке.
  const current = storageKey ? loadProgress() : state;
  const canWrite = storageKey && current.storageKey === storageKey;
  const latest = canWrite ? current.progress : progress;
  const season = latest.seasons[year] ?? { attempts: [] };
  const updated = attempt ? { ...season, attempts: [...season.attempts, attempt] } : season;
  const next = { ...latest, year, seasons: { ...latest.seasons, [year]: updated } };
  if (canWrite) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      return { ...state, progress: next };
    } catch {
      // Квота исчерпана. Последующие ответы остаются в памяти.
    }
  }
  return { progress: next, storageKey: '', notice: unavailable };
}
