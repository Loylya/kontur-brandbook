import { createDefaultState, PALETTES, FONTS, ACCENTS, LAYOUTS } from './state.js';

export const STORAGE_KEY = 'kontur-brandbook-draft';

// Проверяем сохранённые значения, прежде чем передать их интерфейсу.
function validateDraft(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Некорректный черновик');
  }
  const state = createDefaultState();
  for (const [key, limit] of Object.entries({ name: 90, slogan: 100, previewText: 120 })) {
    if (typeof data[key] !== 'string') throw new Error('Некорректный текст');
    state[key] = data[key].slice(0, limit);
  }
  for (const [key, variants] of Object.entries({ paletteId: PALETTES, fontId: FONTS, layoutId: LAYOUTS })) {
    if (!Object.hasOwn(variants, data[key])) throw new Error('Неизвестная настройка');
    state[key] = data[key];
  }
  // В старой версии черновика акцент мог отсутствовать.
  if (data.accentId !== undefined) {
    if (!Object.hasOwn(ACCENTS, data.accentId)) throw new Error('Неизвестный акцент');
    state.accentId = data.accentId;
  }
  if (!Number.isFinite(data.fontSize)) throw new Error('Некорректный размер');
  state.fontSize = Math.min(44, Math.max(22, Math.round(data.fontSize / 2) * 2));
  return state;
}

export function loadDraft() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return { state: raw === null ? createDefaultState() : validateDraft(JSON.parse(raw)), warning: '' };
  } catch {
    return {
      state: createDefaultState(),
      warning: 'Хранилище недоступно или повреждено. Загружены демоданные; можно продолжить работу.'
    };
  }
}

export function saveDraft(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return '';
  } catch {
    return 'Сохранение недоступно. Можно продолжить работу без сохранения.';
  }
}
