import { createDefaultState, LOGO_BACKGROUNDS } from './state.js';
import { loadDraft, saveDraft } from './storage.js';
import { byId, buildAccentControls, validateFields, render, fitMockups } from './render.js';

// app.js связывает данные, события интерфейса и отрисовку.
let { state, warning } = loadDraft();

const fields = {
  name: 'name', slogan: 'slogan', paletteId: 'paletteId', fontId: 'fontId',
  previewText: 'previewText', fontSize: 'fontSize', layoutId: 'layoutId',
  earlyFont: 'fontId', earlyText: 'previewText', earlySize: 'fontSize'
};

function syncControls() {
  for (const [id, key] of Object.entries(fields)) {
    // Не перезаписываем активное поле без необходимости, чтобы не сбивать курсор.
    if (byId(id).value !== String(state[key])) byId(id).value = state[key];
  }
}

function updateState(patch) {
  state = { ...state, ...patch };
  warning = saveDraft(state);
  syncControls();
  render(state, warning);
}

for (const [id, key] of Object.entries(fields)) {
  const control = byId(id);
  control.addEventListener('input', () => {
    const value = key === 'fontSize' ? Number(control.value) : control.value;
    updateState({ [key]: value });
  });
}

buildAccentControls(accentId => updateState({ accentId }));
byId('controls').addEventListener('submit', event => event.preventDefault());
byId('reset').addEventListener('click', () => updateState(createDefaultState()));

// Фон логотипа — локальная демонстрация правил, а не изменение знака.
const logoButtons = document.querySelectorAll('[data-logo-bg]');
logoButtons.forEach(button => {
  button.addEventListener('click', () => {
    const id = button.dataset.logoBg;
    byId('logoStage').style.background = LOGO_BACKGROUNDS[id];
    byId('logoStageImage').src = ['blue', 'bright'].includes(id)
      ? 'assets/logo-white.svg' : 'assets/logo.svg';
    logoButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  });
});

byId('print').addEventListener('click', () => {
  if (!validateFields(state)) {
    location.hash = 'studio';
    byId(state.name.trim() ? 'slogan' : 'name').focus();
    return;
  }
  window.print();
});

window.addEventListener('resize', fitMockups);
window.addEventListener('beforeprint', fitMockups);
window.addEventListener('afterprint', fitMockups);
if (document.fonts) document.fonts.ready.then(fitMockups);

syncControls();
render(state, warning);
