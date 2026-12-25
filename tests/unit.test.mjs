import test from 'node:test';
import assert from 'node:assert/strict';

import {
  calcFromPercentages,
  calcFromWeights,
  scaleRecipeByFactor,
} from '../www/js/core/bakerMath.js';
import { calcPanFactor, calcPanVolume } from '../www/js/core/panConverter.js';
import { calcWaterTemp } from '../www/js/core/ddtCalc.js';
import { convertIngredient } from '../www/js/core/densityConverter.js';
import { filterRecipes } from '../www/js/core/recipeFilter.js';
import { serializeBackup, validateBackupJson } from '../www/js/core/storageSchema.js';
import { RECIPES } from '../www/js/data/recipes.js';

const pctItem = (name, pct, category) => ({ name, pct, category });
const gramItem = (name, grams, category) => ({ name, grams, category });
const findRow = (result, name) => result.rows.find((row) => row.name === name);

function assertClose(actual, expected, tolerance) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${actual}이(가) ${expected} ± ${tolerance} 범위를 벗어남`,
  );
}

function assertFailure(result) {
  assert.equal(result.ok, false);
  assert.equal(typeof result.error, 'string');
  assert.notEqual(result.error, '');
}

const BASIC_DOUGH = [
  pctItem('강력분', 100, 'flour'),
  pctItem('물', 65, 'liquid'),
  pctItem('소금', 2, 'other'),
];
const SHORT_DOUGH = [gramItem('박력분', 100, 'flour'), gramItem('버터', 55, 'fat')];
const BREAD_FLOUR = { gPerCup: 120, gPerMl: 0.5 };
const DDT_INPUT = { desiredDoughTemp: 26, roomTemp: 22, flourTemp: 21, frictionFactor: 24 };

test('U-01 calcFromPercentages: 기본 배합의 무게·합계·수화율', () => {
  const result = calcFromPercentages(500, BASIC_DOUGH);
  assert.equal(result.ok, true);
  assert.equal(result.totalWeight, 835);
  assert.equal(result.totalPct, 167);
  assert.equal(result.hydrationPct, 65);
  assert.equal(findRow(result, '물').grams, 325);
});

test('U-02 calcFromPercentages: 가루 0g은 실패', () => {
  assertFailure(calcFromPercentages(0, BASIC_DOUGH));
});

test('U-03 calcFromPercentages: 음수 가루 무게는 실패', () => {
  assertFailure(calcFromPercentages(-100, BASIC_DOUGH));
});

test('U-04 calcFromPercentages: 가루 두 종류 배합', () => {
  const result = calcFromPercentages(300, [
    pctItem('강력분', 70, 'flour'),
    pctItem('통밀', 30, 'flour'),
    pctItem('물', 72, 'liquid'),
  ]);
  assert.equal(findRow(result, '강력분').grams, 210);
  assert.equal(findRow(result, '통밀').grams, 90);
  assert.equal(result.hydrationPct, 72);
});

test('U-05 calcFromWeights: 무게에서 비율 역산', () => {
  const result = calcFromWeights([
    gramItem('강력분', 400, 'flour'),
    gramItem('물', 280, 'liquid'),
    gramItem('소금', 8, 'other'),
  ]);
  assert.equal(result.ok, true);
  assert.equal(result.flourWeight, 400);
  assert.equal(findRow(result, '물').pct, 70);
  assert.equal(findRow(result, '소금').pct, 2);
  assert.equal(result.hydrationPct, 70);
});

test('U-06 calcFromWeights: 가루가 없으면 실패', () => {
  assertFailure(calcFromWeights([gramItem('설탕', 100, 'sugar')]));
});

test('U-07 calcFromWeights: 빈 배열은 실패', () => {
  assertFailure(calcFromWeights([]));
});

test('U-08 scaleRecipeByFactor: 1.44배, 1g 단위', () => {
  const result = scaleRecipeByFactor(SHORT_DOUGH, 1.44, 1);
  assert.equal(result.ok, true);
  assert.equal(findRow(result, '박력분').grams, 144);
  assert.equal(findRow(result, '버터').grams, 79);
  assert.equal(result.totalWeight, 223);
});

test('U-09 scaleRecipeByFactor: 0.55배, 0.1g 단위', () => {
  const result = scaleRecipeByFactor(SHORT_DOUGH, 0.55, 0.1);
  assert.equal(result.ok, true);
  assert.equal(findRow(result, '박력분').grams, 55);
  assert.equal(findRow(result, '버터').grams, 30.3);
});

test('U-10 calcPanVolume: 원형 팬', () => {
  const result = calcPanVolume({ shape: 'round', d: 15, h: 7 });
  assert.equal(result.ok, true);
  assertClose(result.area, 176.71, 0.01);
  assertClose(result.volume, 1237.0, 0.1);
});

test('U-11 calcPanVolume: 쉬폰 팬은 기둥 면적을 뺀다', () => {
  const result = calcPanVolume({ shape: 'chiffon', d: 17, innerD: 7, h: 8 });
  assert.equal(result.ok, true);
  assertClose(result.area, 188.5, 0.01);
});

test('U-12 calcPanVolume: 기둥이 팬보다 크면 실패', () => {
  assertFailure(calcPanVolume({ shape: 'chiffon', d: 15, innerD: 16, h: 8 }));
});

test('U-13 calcPanVolume: 치수 0은 실패', () => {
  assertFailure(calcPanVolume({ shape: 'rect', w: 20, l: 0, h: 5 }));
});

test('U-14 calcPanFactor: 면적 기준 배수', () => {
  const result = calcPanFactor(
    { shape: 'round', d: 15, h: 7 },
    { shape: 'round', d: 18, h: 7 },
    false,
  );
  assert.equal(result.ok, true);
  assert.equal(result.factor, 1.44);
});

test('U-15 calcPanFactor: 부피 기준 배수', () => {
  const result = calcPanFactor(
    { shape: 'round', d: 15, h: 7 },
    { shape: 'round', d: 18, h: 10 },
    true,
  );
  assert.equal(result.ok, true);
  assert.equal(result.factor, 2.057);
});

test('U-16 calcWaterTemp: 사전반죽 없음', () => {
  const result = calcWaterTemp(DDT_INPUT);
  assert.equal(result.ok, true);
  assert.equal(result.multiplier, 3);
  assert.equal(result.waterTemp, 11);
  assert.equal(result.warning, null);
});

test('U-17 calcWaterTemp: 사전반죽 사용', () => {
  const result = calcWaterTemp({ ...DDT_INPUT, prefermentTemp: 20 });
  assert.equal(result.ok, true);
  assert.equal(result.multiplier, 4);
  assert.equal(result.waterTemp, 17);
});

test('U-18 calcWaterTemp: 0°C 이하이면 경고', () => {
  const result = calcWaterTemp({
    desiredDoughTemp: 24,
    roomTemp: 35,
    flourTemp: 30,
    frictionFactor: 28,
  });
  assert.equal(result.ok, true);
  assert.equal(result.waterTemp, -21);
  assert.equal(typeof result.warning, 'string');
  assert.notEqual(result.warning, '');
});

test('U-19 convertIngredient: 1컵 → g', () => {
  const result = convertIngredient(1, 'cup', 'g', BREAD_FLOUR);
  assert.equal(result.ok, true);
  assert.equal(result.value, 120);
});

test('U-20 convertIngredient: 1큰술 → g', () => {
  const result = convertIngredient(1, 'tbsp', 'g', BREAD_FLOUR);
  assert.equal(result.ok, true);
  assert.equal(result.value, 7.5);
});

test('U-21 filterRecipes: 띄어 쓴 검색어도 식빵을 찾는다', () => {
  const found = filterRecipes(RECIPES, '식 빵', 'all');
  assert.ok(found.length >= 1);
  for (const recipe of found) {
    const fields = [recipe.name, recipe.nameEn, ...recipe.tags];
    assert.ok(
      fields.some((field) => field.replace(/\s+/g, '').includes('식빵')),
      `${recipe.id} ${recipe.name}은(는) 식빵과 관련이 없음`,
    );
  }
});

test('U-22 validateBackupJson: 깨진 JSON 거부, 내보낸 백업은 통과', () => {
  assertFailure(validateBackupJson('{"broken":'));

  const result = validateBackupJson(serializeBackup([{ id: 'r1', name: '테스트', items: [] }]));
  assert.equal(result.ok, true);
  assert.equal(result.recipes.length, 1);
});
