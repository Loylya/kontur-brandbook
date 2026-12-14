// Общие данные брендбука. Здесь меняются палитры, шрифты и демоверсия.
export const DEFAULT_STATE = Object.freeze({
  name: 'КОНТУР',
  slogan: 'Экономика будущего',
  audience: 'Студенты, молодые исследователи, аналитики и специалисты финансовой сферы.',
  goal: 'Развивать экономическую грамотность, исследовательские навыки и культуру принятия решений на основе данных.',
  character: 'Академичный, аналитичный, профессиональный',
  accentId: 'blue',
  paletteId: 'classic',
  fontId: 'golos',
  fontSize: 34,
  fontWeight: 600,
  layoutId: 'panel',
  previewText: 'Анализируем. Исследуем. Развиваем.'
});

export const PALETTES = {
  classic: { name: 'Академическая', bg: '#194780', text: '#FFFFFF', accent: '#3A75C4' },
  light: { name: 'Светлая', bg: '#EAEAEA', text: '#194780', accent: '#3A75C4' },
  contrast: { name: 'Синий акцент', bg: '#3A75C4', text: '#FFFFFF', accent: '#194780' }
};

export const ACCENTS = {
  blue: { name: 'Корпоративный синий', hex: '#3A75C4' },
  green: { name: 'Зелёный', hex: '#729D90' },
  violet: { name: 'Фиолетовый', hex: '#A48BD8' },
  red: { name: 'Красный', hex: '#C65858' },
  gold: { name: 'Золотистый', hex: '#C69A58' }
};

export const FONTS = {
  golos: { name: 'Golos Text', css: '"Golos Text", Arial, sans-serif' },
  plex: { name: 'IBM Plex Sans', css: '"IBM Plex Sans", Arial, sans-serif' }
};

export const LAYOUTS = {
  panel: 'Информационная панель',
  chart: 'Аналитическая графика'
};

export const LOGO_BACKGROUNDS = {
  blue: '#194780', bright: '#3A75C4', white: '#FFFFFF', gray: '#EAEAEA'
};

export function createDefaultState() {
  return { ...DEFAULT_STATE };
}

// Синий акцент берётся из схемы; экспериментальный оттенок заменяет его.
export function currentPalette(state) {
  const palette = PALETTES[state.paletteId];
  return {
    ...palette,
    accent: state.accentId === 'blue' ? palette.accent : ACCENTS[state.accentId].hex
  };
}
