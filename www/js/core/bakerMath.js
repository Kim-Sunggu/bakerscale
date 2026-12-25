// 제빵퍼센트 계산 (DOM 비의존 순수 함수)

// 이진 부동소수점 오차(예: 1.005 * 100 = 100.49999…)를 걷어낸 뒤 반올림한다.
function roundTo(value, digits) {
  const unit = 10 ** digits;
  return Math.round(Number((value * unit).toPrecision(13))) / unit;
}

export function round1(value) {
  return roundTo(value, 1);
}

function fail(error) {
  return { ok: false, error };
}

function isAmount(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function sumBy(items, key, category) {
  return items.reduce(
    (sum, item) => (category === undefined || item.category === category ? sum + item[key] : sum),
    0,
  );
}

function checkItems(items, key) {
  if (!Array.isArray(items) || items.length === 0) {
    return '재료를 한 가지 이상 입력하세요.';
  }
  const bad = items.findIndex((item) => !item || !isAmount(item[key]));
  if (bad >= 0) {
    return `${bad + 1}번째 재료의 값은 0 이상의 숫자여야 합니다.`;
  }
  return null;
}

export function calcFromPercentages(flourWeight, items) {
  if (typeof flourWeight !== 'number' || !Number.isFinite(flourWeight) || flourWeight <= 0) {
    return fail('기준 밀가루 무게는 0보다 큰 숫자여야 합니다.');
  }
  const itemError = checkItems(items, 'pct');
  if (itemError) return fail(itemError);

  const rows = items.map(({ name, pct, category }) => ({
    name,
    pct,
    grams: round1((flourWeight * pct) / 100),
    category,
  }));
  const flourPct = sumBy(items, 'pct', 'flour');
  const liquidPct = sumBy(items, 'pct', 'liquid');

  return {
    ok: true,
    totalWeight: round1(sumBy(rows, 'grams')),
    totalPct: round1(sumBy(items, 'pct')),
    hydrationPct: flourPct > 0 ? round1((liquidPct / flourPct) * 100) : 0,
    rows,
  };
}

export function calcFromWeights(items) {
  const itemError = checkItems(items, 'grams');
  if (itemError) return fail(itemError);

  const flourWeight = sumBy(items, 'grams', 'flour');
  if (flourWeight <= 0) {
    return fail('가루 분류 재료의 무게를 입력해야 비율을 계산할 수 있습니다.');
  }
  const totalWeight = sumBy(items, 'grams');
  const liquidWeight = sumBy(items, 'grams', 'liquid');

  return {
    ok: true,
    flourWeight: round1(flourWeight),
    totalWeight: round1(totalWeight),
    totalPct: round1((totalWeight / flourWeight) * 100),
    hydrationPct: round1((liquidWeight / flourWeight) * 100),
    rows: items.map(({ name, grams, category }) => ({
      name,
      grams,
      pct: round1((grams / flourWeight) * 100),
      category,
    })),
  };
}

export function scaleRecipeByFactor(items, factor, roundStep = 0.1) {
  if (typeof factor !== 'number' || !Number.isFinite(factor) || factor <= 0) {
    return fail('배수는 0보다 큰 숫자여야 합니다.');
  }
  if (typeof roundStep !== 'number' || !Number.isFinite(roundStep) || roundStep <= 0) {
    return fail('반올림 단위는 0보다 큰 숫자여야 합니다.');
  }
  const itemError = checkItems(items, 'grams');
  if (itemError) return fail(itemError);

  const rows = items.map(({ name, grams, category }) => {
    const rounded = Math.round((grams * factor) / roundStep) * roundStep;
    return { name, grams: Number(rounded.toFixed(1)), category };
  });
  return { ok: true, factor, totalWeight: round1(sumBy(rows, 'grams')), rows };
}
