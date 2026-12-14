import { DEFAULT_STATE, ACCENTS, FONTS, LAYOUTS, currentPalette } from './state.js';

export const byId = id => document.getElementById(id);

function element(tag, className = '', text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Подбираем читаемый чёрный или белый текст для образца цвета.
function contrastInk(hex) {
  const rgb = hex.slice(1).match(/../g).map(x => parseInt(x, 16) / 255)
    .map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const luminance = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  return luminance > 0.179 ? '#000000' : '#FFFFFF';
}

export function buildAccentControls(onSelect) {
  document.querySelectorAll('[data-accent-options]').forEach(group => {
    group.setAttribute('role', 'group');
    for (const [id, accent] of Object.entries(ACCENTS)) {
      const button = element('button', 'accent-option');
      button.type = 'button';
      button.dataset.accent = id;
      button.setAttribute('aria-pressed', 'false');
      button.style.setProperty('--swatch', accent.hex);
      button.append(element('span', 'accent-swatch'),
        element('span', 'accent-option-name', id === 'blue' ? 'Синий' : accent.name));
      button.addEventListener('click', () => onSelect(id));
      group.append(button);
    }
  });
}

export function validateFields(state) {
  let valid = true;
  for (const key of ['name', 'slogan']) {
    const empty = !state[key].trim();
    byId(key + 'Error').textContent = empty ? 'Заполните это поле.' : '';
    byId(key).setAttribute('aria-invalid', String(empty));
    byId(key).setAttribute('aria-describedby', key + 'Error');
    valid = valid && !empty;
  }
  return valid;
}

function renderAccent(state) {
  const accent = ACCENTS[state.accentId];
  document.documentElement.style.setProperty('--live-accent', accent.hex);
  document.documentElement.style.setProperty('--accent-ink', contrastInk(accent.hex));
  document.querySelectorAll('[data-accent]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.accent === state.accentId));
  });
  document.querySelectorAll('[data-accent-name]').forEach(node => node.textContent = accent.name);
  document.querySelectorAll('[data-accent-hex]').forEach(node => node.textContent = accent.hex);
}

function renderTypography(state) {
  for (const id of ['earlyTypePreview', 'fontPreview']) {
    const node = byId(id);
    node.textContent = state.previewText || 'Ваш текст';
    node.style.fontFamily = FONTS[state.fontId].css;
    node.style.fontSize = state.fontSize + 'px';
  }
  for (const id of ['earlySizeValue', 'sizeValue']) {
    byId(id).textContent = state.fontSize + ' px';
  }
}

// Оба носителя строятся одной функцией, поэтому получают одинаковые настройки.
function makeMockup(format, state) {
  const palette = currentPalette(state);
  const wrapper = element('figure', 'mockup-wrap');
  const mockup = element('div', `mockup ${format} ${state.layoutId}`);
  mockup.style.setProperty('--m-bg', palette.bg);
  mockup.style.setProperty('--m-text', palette.text);
  mockup.style.setProperty('--m-accent', palette.accent);
  mockup.style.setProperty('--m-font', FONTS[state.fontId].css);
  mockup.style.setProperty('--m-size', state.fontSize / 4 + 'cqw');
  const header = element('div', 'm-header');
  if (state.name === DEFAULT_STATE.name) {
    const logo = element('img');
    logo.src = palette.text === '#FFFFFF' ? 'assets/logo-white.svg' : 'assets/logo.svg';
    logo.alt = '';
    header.append(logo);
  }
  header.append(element('span', '', state.name.trim() || 'Название бренда'),
    element('span', 'm-number', '01'));
  const graphic = element('div', 'm-graphic');
  graphic.setAttribute('aria-hidden', 'true');
  // Статическая SVG-графика; пользовательский текст добавляется через textContent.
  graphic.innerHTML = `<div class="m-back"></div><div class="m-middle"></div><div class="m-front"><svg viewBox="0 0 260 100" preserveAspectRatio="none"><g stroke="currentColor" opacity=".19" fill="none"><path d="M0 25H260M0 50H260M0 75H260M40 0V100M90 0V100M140 0V100M190 0V100M240 0V100"/></g><g fill="currentColor" opacity=".24"><rect x="12" y="70" width="26" height="30"/><rect x="52" y="48" width="26" height="52"/><rect x="92" y="60" width="26" height="40"/><rect x="132" y="35" width="26" height="65"/><rect x="172" y="42" width="26" height="58"/><rect x="212" y="13" width="26" height="87"/></g><path d="M12 80L65 52L105 61L145 35L185 42L225 15L250 23" stroke="currentColor" stroke-width="1.7" fill="none"/></svg></div>`;
  const body = element('div', 'm-body');
  body.append(element('span', 'm-label', 'ОБРАЗОВАНИЕ / ИССЛЕДОВАНИЯ'),
    element('strong', 'm-title', state.slogan.trim() || 'Ваш слоган'),
    element('span', 'm-sub', 'Анализируем. Исследуем. Развиваем.'));
  mockup.append(header, graphic, body,
    element('div', 'm-footer', 'DIGITAL BRAND GUIDE  /  2026     ·····'));
  wrapper.append(mockup, element('figcaption', '', format === 'poster' ? 'Постер / 4:5' : 'Карточка ВКонтакте / 1:1'));
  return wrapper;
}

function renderSummary(state) {
  const palette = currentPalette(state);
  const summary = byId('summary');
  summary.replaceChildren(element('h3', '', state.name.trim() || 'Название бренда'),
    element('p', '', state.slogan.trim() || 'Ваш слоган'));
  const list = element('dl', 'summary-grid');
  const rows = [
    ['Аудитория', state.audience], ['Цель', state.goal], ['Характер', state.character],
    ['Палитра', `${palette.name} / ${palette.bg} / ${palette.text} / ${palette.accent}`],
    ['Акцент', `${ACCENTS[state.accentId].name} / ${palette.accent}`],
    ['Шрифт', `${FONTS[state.fontId].name} / ${state.fontSize} px`],
    ['Композиция', LAYOUTS[state.layoutId]]
  ];
  for (const [label, value] of rows) {
    const row = element('div');
    row.append(element('dt', '', label), element('dd', '', value));
    list.append(row);
  }
  summary.append(list);
}

// Длинный заголовок уменьшается только тогда, когда не помещается в макет.
export function fitMockups() {
  for (const mockup of document.querySelectorAll('.mockup')) {
    const body = mockup.querySelector('.m-body');
    const title = body.querySelector('.m-title');
    title.style.fontSize = '';
    let size = parseFloat(getComputedStyle(title).fontSize);
    while (body.scrollHeight > body.clientHeight + 1 && size > 7) {
      size -= 0.5;
      title.style.fontSize = size + 'px';
    }
  }
}

export function render(state, warning) {
  renderAccent(state);
  renderTypography(state);
  validateFields(state);
  const palette = currentPalette(state);
  byId('palettePreview').replaceChildren(...[palette.bg, palette.text, palette.accent].map(color => {
    const swatch = element('span', '', color);
    swatch.style.background = color;
    swatch.style.color = contrastInk(color);
    return swatch;
  }));
  renderSummary(state);
  for (const id of ['liveMockups', 'finalMockups']) {
    byId(id).replaceChildren(makeMockup('poster', state), makeMockup('social', state));
  }
  byId('status').textContent = warning || 'Черновик сохраняется автоматически.';
  fitMockups();
}
