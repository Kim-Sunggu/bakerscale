// 재료별 밀도로 무게와 부피 단위를 변환 (DOM 비의존 순수 함수)

const GRAMS_PER_OZ = 28.3495;

// 단위 1개가 몇 g인지 돌려준다.
const GRAMS_PER_UNIT = {
  g: () => 1,
  cup: (row) => row.gPerCup,
  tbsp: (row) => row.gPerCup / 16,
  tsp: (row) => row.gPerCup / 48,
  oz: () => GRAMS_PER_OZ,
  ml: (row) => row.gPerMl,
};

function isPositive(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function round2(value) {
  return Math.round(Number((value * 100).toPrecision(13))) / 100;
}

export function convertIngredient(amount, fromUnit, toUnit, densityRow) {
  if (!isPositive(amount)) {
    return { ok: false, error: '변환할 값은 0보다 큰 숫자여야 합니다.' };
  }
  if (!Object.hasOwn(GRAMS_PER_UNIT, fromUnit) || !Object.hasOwn(GRAMS_PER_UNIT, toUnit)) {
    return { ok: false, error: '지원하지 않는 단위입니다.' };
  }
  if (!isPositive(densityRow?.gPerCup) || !isPositive(densityRow?.gPerMl)) {
    return { ok: false, error: '재료의 밀도 정보가 없습니다.' };
  }
  const grams = amount * GRAMS_PER_UNIT[fromUnit](densityRow);
  return { ok: true, value: round2(grams / GRAMS_PER_UNIT[toUnit](densityRow)) };
}
