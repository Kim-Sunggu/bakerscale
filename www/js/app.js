import { calcFromPercentages, calcFromWeights, scaleRecipeByFactor } from './core/bakerMath.js';
import { SHAPE_FIELDS, calcPanFactor, calcPanVolume } from './core/panConverter.js';
import { calcWaterTemp } from './core/ddtCalc.js';
import { convertIngredient } from './core/densityConverter.js';
import { filterRecipes } from './core/recipeFilter.js';
import {
  MAX_RECIPES,
  mergeRecipes,
  normalizeRecipe,
  serializeBackup,
  validateBackupJson,
} from './core/storageSchema.js';
import { RECIPES } from './data/recipes.js';
import { INGREDIENTS } from './data/ingredients.js';
import { PANS } from './data/pans.js';

/* ───────── 공통 도구 ───────── */

const RECIPES_KEY = 'bakerscale_v1_recipes';
const SETTINGS_KEY = 'bakerscale_v1_settings';
const DEFAULT_FLOUR = 500;
const CUSTOM_PAN = 'custom';

const TAB_TITLES = {
  calc: '비율 계산기',
  pan: '팬 환산기',
  tools: '온도·계량',
  recipes: '레시피 도감',
  mine: '내 레시피',
};

const ITEM_CATEGORY_LABELS = {
  flour: '가루',
  liquid: '액체',
  sugar: '당류',
  fat: '유지',
  egg: '달걀',
  dairy: '유제품',
  yeast: '효모',
  salt: '소금',
  other: '기타',
};

const RECIPE_CATEGORY_LABELS = {
  all: '전체',
  bread: '식빵',
  sweetbread: '단과자',
  cake: '케이크',
  cookie: '쿠키',
  tart: '타르트',
};

const DENSITY_GROUP_LABELS = {
  flour: '가루류',
  sugar: '당류',
  fat_dairy: '유지·유제품',
  liquid_egg: '액체·달걀',
  other: '기타·첨가물',
};

const UNIT_LABELS = { g: 'g', cup: '컵', tbsp: '큰술', tsp: '작은술', oz: 'oz', ml: 'ml' };

const SHAPE_LABELS = {
  round: '원형',
  square: '정사각',
  rect: '직사각',
  pound: '파운드',
  chiffon: '쉬폰',
};

const PAN_FIELD_LABELS = {
  d: '지름',
  w: '가로',
  l: '세로',
  h: '높이',
  innerD: '가운데 기둥 지름',
};

const $ = (id) => document.getElementById(id);

// 문자열은 언제나 텍스트 노드로만 들어간다.
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === 'on') {
      for (const [type, handler] of Object.entries(value)) node.addEventListener(type, handler);
    } else if (key === 'class') {
      node.className = value;
    } else if (key.includes('-')) {
      node.setAttribute(key, value);
    } else {
      node[key] = value;
    }
  }
  node.append(...children);
  return node;
}

function toNumber(text) {
  const trimmed = String(text).trim();
  return trimmed === '' ? Number.NaN : Number(trimmed);
}

// 입력 중인 빈 칸은 0으로 본다.
function toAmount(text) {
  return String(text).trim() === '' ? 0 : Number(text);
}

function format(value) {
  return value.toLocaleString('ko-KR', { maximumFractionDigits: 3 });
}

function createId() {
  return `my-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function showNotice(node, message) {
  node.textContent = message ?? '';
  node.hidden = !message;
}

let toastTimer = 0;
let toastUndo = null;

function hideToast() {
  clearTimeout(toastTimer);
  $('toast').hidden = true;
  toastUndo = null;
}

function showToast(message, undo = null) {
  hideToast();
  toastUndo = undo;
  $('toast-text').textContent = message;
  $('toast-undo').hidden = !undo;
  $('toast').hidden = false;
  toastTimer = setTimeout(hideToast, undo ? 7000 : 3500);
}

$('toast-undo').addEventListener('click', () => {
  const undo = toastUndo;
  hideToast();
  undo?.();
});

/* 확인·입력 창. 첫 번째 동작이 Enter로 실행되는 기본 동작이다. */

const promptDialog = $('prompt-dialog');
let resolvePrompt = null;
let promptActions = [];

function closePrompt(action) {
  const resolve = resolvePrompt;
  resolvePrompt = null;
  promptDialog.close();
  resolve?.({ action, text: $('prompt-input').value.trim() });
}

function chooseAction(action) {
  if (action !== 'cancel' && !$('prompt-field').hidden && $('prompt-input').value.trim() === '') {
    $('prompt-error').hidden = false;
    $('prompt-input').focus();
    return;
  }
  closePrompt(action);
}

function openPrompt({ title, message = '', input = null, actions }) {
  $('prompt-title').textContent = title;
  $('prompt-message').textContent = message;
  $('prompt-message').hidden = !message;
  $('prompt-field').hidden = input === null;
  $('prompt-error').hidden = true;
  $('prompt-input').value = input ?? '';
  promptActions = actions;

  const cancel = el('button', {
    type: 'button',
    class: 'btn btn-quiet',
    textContent: '취소',
    on: { click: () => chooseAction('cancel') },
  });
  $('prompt-actions').replaceChildren(
    ...actions.map(({ value, label, style = '' }, index) =>
      el('button', {
        type: index === 0 ? 'submit' : 'button',
        class: `btn ${style}`,
        textContent: label,
        on: index === 0 ? {} : { click: () => chooseAction(value) },
      }),
    ),
    cancel,
  );
  promptDialog.showModal();
  if (input === null) cancel.focus();
  else $('prompt-input').select();

  return new Promise((resolve) => {
    resolvePrompt = resolve;
  });
}

$('prompt-form').addEventListener('submit', (event) => {
  event.preventDefault();
  chooseAction(promptActions[0].value);
});
$('prompt-input').addEventListener('input', () => {
  $('prompt-error').hidden = true;
});
promptDialog.addEventListener('cancel', (event) => {
  event.preventDefault();
  closePrompt('cancel');
});

/* ───────── 저장소 ───────── */

function readStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

const STORAGE_ERROR = '기기 저장소에 쓸 수 없습니다. 앱을 닫으면 변경 내용이 사라집니다.';

function readMyRecipes() {
  const stored = readStorage(RECIPES_KEY);
  return Array.isArray(stored) ? stored.map(normalizeRecipe).filter(Boolean) : [];
}

let myRecipes = readMyRecipes();
let settings = { largeText: readStorage(SETTINGS_KEY)?.largeText === true };

function updateMyRecipes(next, message, undo = null) {
  myRecipes = next;
  const saved = writeStorage(RECIPES_KEY, myRecipes);
  renderMine();
  showToast(saved ? message : STORAGE_ERROR, undo);
}

/* ───────── 탭 전환 ───────── */

const tabButtons = [...document.querySelectorAll('[data-tab]')];
const scrollPositions = {};
let currentTab = 'calc';

function showTab(name) {
  if (name !== currentTab) {
    scrollPositions[currentTab] = window.scrollY;
    currentTab = name;
  }
  for (const key of Object.keys(TAB_TITLES)) $(`tab-${key}`).hidden = key !== name;
  for (const button of tabButtons) {
    if (button.dataset.tab === name) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
  $('screen-title').textContent = TAB_TITLES[name];
  window.scrollTo(0, scrollPositions[name] ?? 0);
}

for (const button of tabButtons) {
  button.addEventListener('click', () => showTab(button.dataset.tab));
}

/* ───────── 비율 계산기 ───────── */

// 입력 중인 값을 그대로 보존하려고 pct·grams·flourWeight는 문자열로 둔다.
// converted: 현재 모드의 값에서 반대쪽 값을 이미 만들어 둔 상태인지 여부
let calc = null;
let roundStep = 0.1;
let rowInputs = [];

function createCalc({ title, mode, flourWeight, items, sourceId = null }) {
  return {
    title,
    mode,
    sourceId,
    flourWeight: String(flourWeight),
    converted: false,
    rows: items.map((item) => ({
      name: item.name,
      category: item.category,
      pct: String(item.pct ?? ''),
      grams: String(item.grams ?? ''),
    })),
  };
}

function calcFromBuiltIn(recipe) {
  return createCalc({
    title: recipe.name,
    mode: 'pct',
    flourWeight: DEFAULT_FLOUR,
    items: recipe.items,
  });
}

function computeCalc() {
  if (calc.mode === 'grams') {
    return calcFromWeights(
      calc.rows.map(({ name, grams, category }) => ({ name, grams: toAmount(grams), category })),
    );
  }
  const flourWeight = toNumber(calc.flourWeight);
  const base = calcFromPercentages(
    flourWeight,
    calc.rows.map(({ name, pct, category }) => ({ name, pct: toAmount(pct), category })),
  );
  if (!base.ok) return base;

  const rounded = scaleRecipeByFactor(base.rows, 1, roundStep);
  if (!rounded.ok) return rounded;
  return {
    ...base,
    flourWeight,
    totalWeight: rounded.totalWeight,
    rows: base.rows.map((row, index) => ({ ...row, grams: rounded.rows[index].grams })),
    lostToRounding: base.rows.some((row, index) => row.grams > 0 && rounded.rows[index].grams === 0),
  };
}

function calcNotice(result) {
  if (!result.ok) return result.error;
  const flourPct = result.rows
    .filter((row) => row.category === 'flour')
    .reduce((sum, row) => sum + row.pct, 0);
  if (flourPct === 0) return '분류가 「가루」인 재료가 없어 수화율을 계산할 수 없습니다.';
  if (calc.mode === 'pct' && Math.abs(flourPct - 100) > 0.5) {
    return `가루 합계가 ${format(flourPct)}%입니다. 제빵퍼센트는 가루 합계를 100%로 맞춥니다.`;
  }
  if (result.lostToRounding) {
    return '1g 단위로 반올림해 0g이 된 재료가 있습니다. 0.1g 단위로 바꿔 보세요.';
  }
  return '';
}

function updateCalc() {
  const result = computeCalc();
  const byPct = calc.mode === 'pct';

  rowInputs.forEach(({ pct, grams }, index) => {
    const output = byPct ? grams : pct;
    output.value = result.ok ? result.rows[index][byPct ? 'grams' : 'pct'] : '';
  });
  if (!byPct) $('flour-weight').value = result.ok ? result.flourWeight : '';

  $('calc-total').textContent = result.ok ? format(result.totalWeight) : '–';
  $('calc-total-pct').textContent = result.ok ? `${format(result.totalPct)}%` : '–';
  $('calc-hydration').textContent = result.ok ? `${format(result.hydrationPct)}%` : '–';
  showNotice($('calc-message'), calcNotice(result));
  updatePanTable();
}

function editCalc(change) {
  change();
  calc.converted = false;
  updateCalc();
}

function buildRow(row, index) {
  const label = row.name || `${index + 1}번째 재료`;
  const byPct = calc.mode === 'pct';

  const amountInput = (key, unit, readOnly) =>
    el('input', {
      type: 'number',
      inputMode: 'decimal',
      min: '0',
      step: 'any',
      autocomplete: 'off',
      value: readOnly ? '' : row[key],
      readOnly,
      tabIndex: readOnly ? -1 : 0,
      'aria-label': `${label} ${unit === '%' ? '퍼센트' : '그램'}`,
      on: { input: (event) => editCalc(() => { row[key] = event.target.value; }) },
    });
  const pct = amountInput('pct', '%', !byPct);
  const grams = amountInput('grams', 'g', byPct);
  rowInputs.push({ pct, grams });

  return el(
    'li',
    {},
    el(
      'div',
      { class: 'row-head' },
      el('input', {
        type: 'text',
        value: row.name,
        placeholder: '재료 이름',
        maxLength: 40,
        autocomplete: 'off',
        'aria-label': `${index + 1}번째 재료 이름`,
        on: { input: (event) => editCalc(() => { row.name = event.target.value; }) },
      }),
      el(
        'button',
        {
          type: 'button',
          class: 'btn btn-icon',
          'aria-label': `${label} 삭제`,
          on: { click: () => removeRow(index) },
        },
        '✕',
      ),
    ),
    el(
      'select',
      {
        'aria-label': `${label} 분류`,
        on: { change: (event) => editCalc(() => { row.category = event.target.value; }) },
      },
      ...Object.entries(ITEM_CATEGORY_LABELS).map(([value, text]) =>
        el('option', { value, textContent: text, selected: value === row.category }),
      ),
    ),
    el('span', { class: 'unit-input' }, pct, el('i', { textContent: '%' })),
    el('span', { class: 'unit-input' }, grams, el('i', { textContent: 'g' })),
  );
}

function renderCalc() {
  const byPct = calc.mode === 'pct';
  rowInputs = [];
  $('calc-title').textContent = calc.title;
  $('calc-mode-hint').textContent = byPct
    ? '재료별 %를 입력하면 무게(g)를 계산합니다.'
    : '재료별 무게(g)를 입력하면 %를 계산합니다.';
  for (const radio of document.getElementsByName('calc-mode')) radio.checked = radio.value === calc.mode;
  $('flour-weight').readOnly = !byPct;
  $('flour-weight').value = calc.flourWeight;
  $('calc-rows').replaceChildren(...calc.rows.map(buildRow));
  updateCalc();
}

function replaceCalc(next, message) {
  const previous = calc;
  calc = next;
  renderCalc();
  showToast(message, () => {
    calc = previous;
    renderCalc();
  });
}

function removeRow(index) {
  replaceCalc(
    { ...calc, converted: false, rows: calc.rows.filter((_, i) => i !== index) },
    `${calc.rows[index].name || '재료'} 삭제함`,
  );
}

function setCalcMode(mode) {
  if (mode === calc.mode) return;
  const result = computeCalc();
  // 값을 고치지 않고 모드만 오갔다면 원래 입력값을 유지해 반올림 오차가 쌓이지 않게 한다.
  if (result.ok && !calc.converted) {
    calc.rows.forEach((row, index) => {
      if (mode === 'grams') row.grams = String(result.rows[index].grams);
      else row.pct = String(result.rows[index].pct);
    });
    if (mode === 'pct') calc.flourWeight = String(result.flourWeight);
    calc.converted = true;
  }
  calc.mode = mode;
  renderCalc();
}

for (const radio of document.getElementsByName('calc-mode')) {
  radio.addEventListener('change', () => setCalcMode(radio.value));
}

$('flour-weight').addEventListener('input', (event) => {
  editCalc(() => { calc.flourWeight = event.target.value; });
});

const stepRadios = [...document.querySelectorAll('[data-step]')];
for (const radio of stepRadios) {
  radio.addEventListener('change', () => {
    roundStep = Number(radio.value);
    for (const other of stepRadios) other.checked = Number(other.value) === roundStep;
    if (calc.mode === 'pct') calc.converted = false;
    updateCalc();
  });
}

$('add-row').addEventListener('click', () => {
  calc.rows.push({ name: '', category: 'other', pct: '', grams: '' });
  calc.converted = false;
  renderCalc();
  $('calc-rows').lastElementChild.querySelector('input').focus();
});

$('go-recipes').addEventListener('click', () => showTab('recipes'));

$('save-recipe').addEventListener('click', async () => {
  const result = computeCalc();
  if (!result.ok) {
    showToast(result.error);
    return;
  }
  const source = myRecipes.find((recipe) => recipe.id === calc.sourceId);
  const actions = [{ value: 'new', label: source ? '새 배합으로 저장' : '저장', style: 'btn-primary' }];
  if (source) actions.push({ value: 'overwrite', label: `「${source.name}」에 덮어쓰기` });

  const { action, text } = await openPrompt({
    title: '내 레시피로 저장',
    input: calc.title,
    actions,
  });
  if (action === 'cancel') return;
  if (action === 'new' && myRecipes.length >= MAX_RECIPES) {
    showToast(`배합은 최대 ${MAX_RECIPES}개까지 저장할 수 있습니다. 쓰지 않는 배합을 지워 주세요.`);
    return;
  }

  const record = {
    id: action === 'overwrite' ? source.id : createId(),
    name: text,
    mode: calc.mode,
    flourWeight: result.flourWeight,
    savedAt: new Date().toISOString(),
    items: result.rows.map(({ name, pct, grams, category }, index) => ({
      name: name.trim() || `재료 ${index + 1}`,
      pct,
      grams,
      category,
    })),
  };
  calc.title = record.name;
  calc.sourceId = record.id;
  $('calc-title').textContent = calc.title;
  updateMyRecipes(
    action === 'overwrite'
      ? myRecipes.map((recipe) => (recipe.id === record.id ? record : recipe))
      : [record, ...myRecipes],
    `「${record.name}」 저장함`,
  );
});

/* ───────── 팬 환산기 ───────── */

const pans = {
  source: { presetId: 'PAN-02', custom: null },
  target: { presetId: 'PAN-03', custom: null },
};

const findPan = (id) => PANS.find((pan) => pan.id === id);

function panSpec(side) {
  const { presetId, custom } = pans[side];
  if (presetId !== CUSTOM_PAN) return findPan(presetId);
  const spec = { shape: custom.shape };
  for (const field of SHAPE_FIELDS[custom.shape]) spec[field] = toNumber(custom[field] ?? '');
  return spec;
}

function currentPanFactor() {
  return calcPanFactor(panSpec('source'), panSpec('target'), $('pan-use-height').checked);
}

function renderCustomPan(side) {
  const box = $(`pan-custom-${side}`);
  const state = pans[side];
  box.hidden = state.presetId !== CUSTOM_PAN;
  if (box.hidden) {
    box.replaceChildren();
    return;
  }

  const shapeId = `pan-${side}-shape`;
  const shapeSelect = el(
    'select',
    {
      id: shapeId,
      on: {
        change: (event) => {
          state.custom.shape = event.target.value;
          renderCustomPan(side);
          updatePan();
          $(shapeId).focus();
        },
      },
    },
    ...Object.entries(SHAPE_LABELS).map(([value, text]) =>
      el('option', { value, textContent: text, selected: value === state.custom.shape }),
    ),
  );

  box.replaceChildren(
    el('div', { class: 'field' }, el('label', { htmlFor: shapeId, textContent: '모양' }), shapeSelect),
    el(
      'div',
      { class: 'field-grid' },
      ...SHAPE_FIELDS[state.custom.shape].map((field) => {
        const id = `pan-${side}-${field}`;
        return el(
          'div',
          { class: 'field' },
          el('label', { htmlFor: id, textContent: PAN_FIELD_LABELS[field] }),
          el(
            'span',
            { class: 'unit-input' },
            el('input', {
              id,
              type: 'number',
              inputMode: 'decimal',
              min: '0',
              step: 'any',
              value: state.custom[field] ?? '',
              on: {
                input: (event) => {
                  state.custom[field] = event.target.value;
                  updatePan();
                },
              },
            }),
            el('i', { textContent: 'cm' }),
          ),
        );
      }),
    ),
  );
}

function selectPan(side, presetId) {
  const previous = findPan(pans[side].presetId);
  pans[side].presetId = presetId;
  if (presetId === CUSTOM_PAN && previous) {
    // 직전에 고른 팬 치수를 출발점으로 준다.
    const custom = { shape: previous.shape };
    for (const field of SHAPE_FIELDS[previous.shape]) custom[field] = String(previous[field]);
    pans[side].custom = custom;
  }
  renderCustomPan(side);
  updatePan();
}

function panFootprint(spec) {
  const width = spec.d ?? spec.w;
  return { width, length: spec.l ?? width };
}

function drawPans() {
  const specs = { source: panSpec('source'), target: panSpec('target') };
  const valid = Object.values(specs).filter((spec) => calcPanVolume(spec).ok).map(panFootprint);
  const longest = Math.max(...valid.flatMap(({ width, length }) => [width, length]));

  for (const [side, spec] of Object.entries(specs)) {
    const metrics = calcPanVolume(spec);
    const shape = $(`pan-shape-${side}`);
    shape.hidden = !metrics.ok;
    $(`pan-area-${side}`).textContent = metrics.ok
      ? `면적 ${format(metrics.area)}cm²`
      : '치수를 확인하세요';
    $(`pan-volume-${side}`).textContent = metrics.ok ? `부피 ${format(metrics.volume)}cm³` : '';
    if (!metrics.ok) continue;

    const { width, length } = panFootprint(spec);
    const isChiffon = spec.shape === 'chiffon';
    shape.classList.toggle('is-round', isChiffon || spec.shape === 'round');
    shape.classList.toggle('has-tube', isChiffon);
    shape.style.width = `${(width / longest) * 100}%`;
    shape.style.height = `${(length / longest) * 100}%`;
    if (isChiffon) shape.firstElementChild.style.width = `${(spec.innerD / spec.d) * 100}%`;
  }
}

function updatePan() {
  const result = currentPanFactor();
  $('pan-factor').textContent = result.ok ? format(result.factor) : '–';
  $('pan-factor-caption').textContent = $('pan-use-height').checked
    ? '목표 부피 ÷ 원본 부피'
    : '목표 면적 ÷ 원본 면적';
  showNotice($('pan-message'), result.ok ? '' : result.error);
  drawPans();
  updatePanTable();
}

function scaleCurrentCalc() {
  const factor = currentPanFactor();
  if (!factor.ok) return { ok: false, error: factor.error };
  const current = computeCalc();
  if (!current.ok) return { ok: false, error: `비율 계산기: ${current.error}` };
  return { ...scaleRecipeByFactor(current.rows, factor.factor, roundStep), current };
}

function updatePanTable() {
  const scaled = scaleCurrentCalc();
  $('apply-factor').disabled = !scaled.ok;
  if (!scaled.ok) {
    $('pan-result').replaceChildren(el('p', { class: 'empty', textContent: scaled.error }));
    return;
  }
  const headings = [calc.title, '현재(g)', `×${format(scaled.factor)} (g)`];
  $('pan-result').replaceChildren(
    el(
      'table',
      { class: 'data-table' },
      el(
        'thead',
        {},
        el('tr', {}, ...headings.map((text) => el('th', { scope: 'col', textContent: text }))),
      ),
      el(
        'tbody',
        {},
        ...scaled.rows.map((row, index) =>
          el(
            'tr',
            {},
            el('td', { textContent: row.name || `${index + 1}번째 재료` }),
            el('td', { textContent: format(scaled.current.rows[index].grams) }),
            el('td', { textContent: format(row.grams) }),
          ),
        ),
      ),
      el(
        'tfoot',
        {},
        el(
          'tr',
          {},
          el('td', { textContent: '합계' }),
          el('td', { textContent: format(scaled.current.totalWeight) }),
          el('td', { textContent: format(scaled.totalWeight) }),
        ),
      ),
    ),
  );
}

for (const side of ['source', 'target']) {
  const select = $(`pan-${side}`);
  select.append(
    ...Object.entries(SHAPE_LABELS).map(([shape, label]) =>
      el(
        'optgroup',
        { label },
        ...PANS.filter((pan) => pan.shape === shape).map((pan) =>
          el('option', { value: pan.id, textContent: `${pan.name} · 높이 ${pan.h}cm` }),
        ),
      ),
    ),
    el('option', { value: CUSTOM_PAN, textContent: '직접 입력' }),
  );
  select.value = pans[side].presetId;
  select.addEventListener('change', () => selectPan(side, select.value));
}

$('pan-use-height').addEventListener('change', updatePan);

$('apply-factor').addEventListener('click', () => {
  const scaled = scaleCurrentCalc();
  if (!scaled.ok) return;
  const next = createCalc({
    title: calc.title,
    sourceId: calc.sourceId,
    mode: 'grams',
    flourWeight: '',
    items: scaled.rows,
  });
  replaceCalc(next, `배수 ×${format(scaled.factor)} 적용함`);
  showTab('calc');
  window.scrollTo(0, 0);
});

/* ───────── 온도·계량 ───────── */

function updateWaterTemp() {
  const usePreferment = $('ddt-use-preferment').checked;
  $('ddt-preferment-field').hidden = !usePreferment;

  const input = {
    desiredDoughTemp: toNumber($('ddt-desired').value),
    roomTemp: toNumber($('ddt-room').value),
    flourTemp: toNumber($('ddt-flour').value),
    frictionFactor: toNumber($('ddt-friction').value),
  };
  if (usePreferment) input.prefermentTemp = toNumber($('ddt-preferment').value);

  const missingPreferment = usePreferment && !Number.isFinite(input.prefermentTemp);
  const result = missingPreferment
    ? { ok: false, error: '사전반죽 온도를 숫자로 입력하세요.' }
    : calcWaterTemp(input);

  $('ddt-water').textContent = result.ok ? format(result.waterTemp) : '–';
  $('ddt-multiplier').textContent = `×${usePreferment ? 4 : 3}`;
  $('ddt-formula').textContent = result.ok
    ? [
        `${input.desiredDoughTemp}×${result.multiplier}`,
        input.roomTemp,
        input.flourTemp,
        input.frictionFactor,
        ...(usePreferment ? [input.prefermentTemp] : []),
      ]
        .map((part) => (part < 0 ? `(${part})` : part))
        .join(' − ')
    : '값을 모두 입력하세요';
  showNotice($('ddt-message'), result.ok ? result.warning : result.error);
}

for (const id of ['ddt-desired', 'ddt-room', 'ddt-flour', 'ddt-friction', 'ddt-preferment']) {
  $(id).addEventListener('input', updateWaterTemp);
}
$('ddt-use-preferment').addEventListener('change', updateWaterTemp);

$('density-ingredient').append(
  ...Object.entries(DENSITY_GROUP_LABELS).map(([category, label]) =>
    el(
      'optgroup',
      { label },
      ...INGREDIENTS.filter((row) => row.category === category).map((row) =>
        el('option', { value: row.id, textContent: `${row.name} · ${row.nameEn}` }),
      ),
    ),
  ),
);
for (const id of ['density-from', 'density-to']) {
  $(id).append(
    ...Object.entries(UNIT_LABELS).map(([value, text]) => el('option', { value, textContent: text })),
  );
}
$('density-from').value = 'cup';
$('density-to').value = 'g';

function updateDensity() {
  const ingredient = INGREDIENTS.find((row) => row.id === $('density-ingredient').value);
  const amount = toNumber($('density-amount').value);
  const from = $('density-from').value;
  const to = $('density-to').value;
  const result = convertIngredient(amount, from, to, ingredient);

  $('density-result').textContent = result.ok
    ? `${format(amount)}${UNIT_LABELS[from]} = ${format(result.value)}${UNIT_LABELS[to]}`
    : result.error;
  $('density-note').textContent =
    `${ingredient.name}: 1컵 ${format(ingredient.gPerCup)}g, 1ml ${format(ingredient.gPerMl)}g. ` +
    '1컵 240ml, 1큰술 15ml, 1작은술 5ml 기준이며 담는 방법에 따라 달라질 수 있습니다.';
}

for (const id of ['density-ingredient', 'density-from', 'density-to']) {
  $(id).addEventListener('change', updateDensity);
}
$('density-amount').addEventListener('input', updateDensity);
$('density-swap').addEventListener('click', () => {
  const from = $('density-from').value;
  $('density-from').value = $('density-to').value;
  $('density-to').value = from;
  updateDensity();
});

/* ───────── 레시피 도감 ───────── */

let recipeCategory = 'all';
let openedRecipe = null;

const chipButtons = Object.entries(RECIPE_CATEGORY_LABELS).map(([category, label]) => {
  const count = el('b');
  const button = el(
    'button',
    {
      type: 'button',
      on: {
        click: () => {
          recipeCategory = category;
          renderRecipes();
        },
      },
    },
    label,
    count,
  );
  return { category, button, count };
});
$('recipe-chips').append(...chipButtons.map(({ button }) => button));

function buildRecipeCard(recipe) {
  const summary = recipe.items.slice(0, 4).map((item) => `${item.name} ${item.pct}`).join(' · ');
  return el(
    'li',
    {},
    el(
      'button',
      { type: 'button', class: 'card', on: { click: () => openRecipe(recipe) } },
      el('strong', { textContent: recipe.name }),
      el('span', { class: 'card-category', textContent: RECIPE_CATEGORY_LABELS[recipe.category] }),
      el('span', { class: 'card-en', textContent: recipe.nameEn }),
      el('span', { class: 'card-summary', textContent: summary }),
    ),
  );
}

function renderRecipes() {
  const query = $('recipe-search').value;
  for (const { category, button, count } of chipButtons) {
    count.textContent = filterRecipes(RECIPES, query, category).length;
    button.setAttribute('aria-pressed', String(category === recipeCategory));
  }
  const found = filterRecipes(RECIPES, query, recipeCategory);
  $('recipe-empty').hidden = found.length > 0;
  $('recipe-list').replaceChildren(...found.map(buildRecipeCard));
}

function openRecipe(recipe) {
  const result = calcFromPercentages(DEFAULT_FLOUR, recipe.items);
  openedRecipe = recipe;
  $('detail-name').textContent = recipe.name;
  $('detail-sub').textContent = `${recipe.nameEn} · ${RECIPE_CATEGORY_LABELS[recipe.category]}`;
  const badges = [el('span', { class: 'badge', textContent: `총 ${format(result.totalWeight)}g` })];
  if (result.hydrationPct > 0) {
    badges.push(
      el('span', { class: 'badge badge-accent', textContent: `수화율 ${format(result.hydrationPct)}%` }),
    );
  }
  $('detail-badges').replaceChildren(...badges);
  $('detail-rows').replaceChildren(
    ...result.rows.map((row) =>
      el(
        'tr',
        {},
        el('td', { textContent: row.name }),
        el('td', { textContent: format(row.pct) }),
        el('td', { textContent: `${format(row.grams)}g` }),
      ),
    ),
  );
  $('detail-tags').replaceChildren(
    ...recipe.tags.map((tag) => el('span', { textContent: `#${tag}` })),
  );
  $('recipe-dialog').showModal();
  document.querySelector('#recipe-dialog .sheet-body').scrollTop = 0;
}

$('recipe-search').addEventListener('input', renderRecipes);
$('detail-close').addEventListener('click', () => $('recipe-dialog').close());
$('recipe-dialog').addEventListener('click', (event) => {
  if (event.target === $('recipe-dialog')) $('recipe-dialog').close(); // 바깥쪽을 누르면 닫기
});
$('detail-load').addEventListener('click', () => {
  $('recipe-dialog').close();
  loadToCalc(calcFromBuiltIn(openedRecipe));
});

function loadToCalc(next) {
  replaceCalc(next, `「${next.title}」 불러옴`);
  showTab('calc');
  window.scrollTo(0, 0);
}

/* ───────── 내 레시피·설정 ───────── */

async function renameRecipe(recipe) {
  const { action, text } = await openPrompt({
    title: '이름 변경',
    input: recipe.name,
    actions: [{ value: 'rename', label: '변경', style: 'btn-primary' }],
  });
  if (action !== 'rename') return;
  if (calc.sourceId === recipe.id) {
    calc.title = text;
    $('calc-title').textContent = text;
    updatePanTable();
  }
  updateMyRecipes(
    myRecipes.map((item) => (item.id === recipe.id ? { ...item, name: text } : item)),
    '이름을 변경했습니다.',
  );
}

function duplicateRecipe(recipe) {
  if (myRecipes.length >= MAX_RECIPES) {
    showToast(`배합은 최대 ${MAX_RECIPES}개까지 저장할 수 있습니다.`);
    return;
  }
  const copy = {
    ...structuredClone(recipe),
    id: createId(),
    name: `${recipe.name} 사본`,
    savedAt: new Date().toISOString(),
  };
  updateMyRecipes(
    myRecipes.flatMap((item) => (item.id === recipe.id ? [item, copy] : [item])),
    `「${copy.name}」 만듦`,
  );
}

async function deleteRecipe(recipe) {
  const { action } = await openPrompt({
    title: `「${recipe.name}」을(를) 삭제할까요?`,
    actions: [{ value: 'delete', label: '삭제', style: 'btn-danger' }],
  });
  if (action !== 'delete') return;
  const previous = myRecipes;
  updateMyRecipes(
    myRecipes.filter((item) => item.id !== recipe.id),
    '삭제했습니다.',
    () => updateMyRecipes(previous, '되돌렸습니다.'),
  );
}

function buildMyRecipe(recipe) {
  const summary = recipe.items.slice(0, 4).map((item) => item.name).join(' · ');
  const action = (label, handler, style = '') =>
    el('button', {
      type: 'button',
      class: `btn ${style}`,
      textContent: label,
      'aria-label': `${recipe.name} ${label}`,
      on: { click: () => handler(recipe) },
    });
  return el(
    'li',
    {},
    el('strong', { textContent: recipe.name }),
    el('p', { class: 'hint', textContent: `가루 ${format(recipe.flourWeight)}g · ${summary}` }),
    el(
      'div',
      { class: 'mine-actions' },
      action('불러오기', () =>
        loadToCalc(createCalc({ ...recipe, title: recipe.name, sourceId: recipe.id })),
      ),
      action('이름 변경', renameRecipe),
      action('복제', duplicateRecipe),
      action('삭제', deleteRecipe, 'btn-danger'),
    ),
  );
}

function renderMine() {
  $('mine-count').textContent = `${myRecipes.length} / 최대 ${MAX_RECIPES}개`;
  $('mine-empty').hidden = myRecipes.length > 0;
  $('mine-list').replaceChildren(...myRecipes.map(buildMyRecipe));
  $('export-area').hidden = true; // 목록이 바뀌면 이전 백업 텍스트는 최신이 아니다.
}

$('export-json').addEventListener('click', () => {
  if (myRecipes.length === 0) {
    showToast('내보낼 배합이 없습니다. 먼저 배합을 저장하세요.');
    return;
  }
  $('export-text').value = serializeBackup(myRecipes);
  $('export-area').hidden = false;
});

$('copy-json').addEventListener('click', async () => {
  const box = $('export-text');
  let copied = false;
  try {
    await navigator.clipboard.writeText(box.value);
    copied = true;
  } catch {
    // 클립보드 API가 막힌 WebView에서는 선택 영역 복사로 대신한다.
    box.focus();
    box.select();
    copied = document.execCommand('copy');
  }
  showToast(copied ? '백업 텍스트를 복사했습니다.' : '복사하지 못했습니다. 텍스트를 길게 눌러 직접 복사하세요.');
});

$('download-json').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([$('export-text').value], { type: 'application/json' }));
  const link = el('a', {
    href: url,
    download: `bakerscale-backup-${new Date().toISOString().slice(0, 10)}.json`,
  });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
});

$('import-text').addEventListener('input', () => showNotice($('import-message'), ''));

$('import-json').addEventListener('click', async () => {
  const result = validateBackupJson($('import-text').value);
  if (!result.ok) {
    showNotice($('import-message'), result.error);
    return;
  }
  const { action } = await openPrompt({
    title: `배합 ${result.recipes.length}개를 가져올까요?`,
    message:
      `병합하면 지금 저장된 ${myRecipes.length}개에 더합니다. ` +
      `덮어쓰면 지금 저장된 ${myRecipes.length}개가 사라집니다.`,
    actions: [
      { value: 'merge', label: '병합', style: 'btn-primary' },
      { value: 'overwrite', label: '덮어쓰기', style: 'btn-danger' },
    ],
  });
  if (action === 'cancel') return;

  const { recipes, added, skipped } = mergeRecipes(
    action === 'merge' ? myRecipes : [],
    result.recipes,
    createId,
  );
  if (recipes.length > MAX_RECIPES) {
    showNotice(
      $('import-message'),
      `가져오면 ${recipes.length}개가 되어 최대 ${MAX_RECIPES}개를 넘습니다. 배합을 줄인 뒤 다시 시도하세요.`,
    );
    return;
  }
  $('import-text').value = '';
  showNotice($('import-message'), '');
  const previous = myRecipes;
  updateMyRecipes(
    recipes,
    `${added}개를 가져왔습니다.${skipped > 0 ? ` 중복 ${skipped}개는 건너뛰었습니다.` : ''}`,
    () => updateMyRecipes(previous, '되돌렸습니다.'),
  );
});

function applySettings() {
  document.documentElement.classList.toggle('large', settings.largeText);
  for (const radio of document.getElementsByName('text-size')) {
    radio.checked = (radio.value === 'large') === settings.largeText;
  }
}

for (const radio of document.getElementsByName('text-size')) {
  radio.addEventListener('change', () => {
    settings = { largeText: radio.value === 'large' };
    applySettings();
    if (!writeStorage(SETTINGS_KEY, settings)) showToast(STORAGE_ERROR);
  });
}

$('reset-data').addEventListener('click', async () => {
  const first = await openPrompt({
    title: '데이터를 초기화할까요?',
    message: `저장한 배합 ${myRecipes.length}개와 글자 크기 설정을 모두 지웁니다.`,
    actions: [{ value: 'next', label: '계속', style: 'btn-danger' }],
  });
  if (first.action !== 'next') return;
  const second = await openPrompt({
    title: '정말 모두 지울까요?',
    message: '지운 배합은 되돌릴 수 없습니다. 필요하면 먼저 JSON으로 내보내세요.',
    actions: [{ value: 'reset', label: '모두 지우기', style: 'btn-danger' }],
  });
  if (second.action !== 'reset') return;

  let cleared = true;
  try {
    localStorage.removeItem(RECIPES_KEY);
    localStorage.removeItem(SETTINGS_KEY);
  } catch {
    cleared = false;
  }
  myRecipes = [];
  settings = { largeText: false };
  calc = calcFromBuiltIn(RECIPES[0]);
  applySettings();
  renderCalc();
  renderMine();
  showToast(cleared ? '모든 데이터를 지웠습니다.' : STORAGE_ERROR);
});

/* ───────── 시작 ───────── */

// 화면이 시스템 막대 뒤까지 그려지는 WebView(140 이상)에서는 기기가 다크 모드여도
// 크림색 배경 위의 상태 표시줄 아이콘이 보이도록 어두운 아이콘으로 고정한다.
function setSystemBarStyle() {
  const version = Number(/Chrome\/(\d+)/.exec(navigator.userAgent)?.[1] ?? 0);
  if (version < 140) return;
  window.Capacitor?.Plugins?.SystemBars?.setStyle?.({ style: 'LIGHT' })?.catch?.(() => {});
}

calc = calcFromBuiltIn(RECIPES[0]);
applySettings();
renderCalc();
updatePan();
updateWaterTemp();
updateDensity();
renderRecipes();
renderMine();
showTab('calc');
setSystemBarStyle();
