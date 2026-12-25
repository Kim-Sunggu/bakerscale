import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

import { calcPanVolume } from '../www/js/core/panConverter.js';
import { INGREDIENTS } from '../www/js/data/ingredients.js';
import { PANS } from '../www/js/data/pans.js';
import { RECIPES } from '../www/js/data/recipes.js';

const ROOT = join(import.meta.dirname, '..');
const APP_ID = 'com.sgcodelab.bakerscale';
const BUILD_GRADLE = join(ROOT, 'android/app/build.gradle');
const MANIFEST = join(ROOT, 'android/app/src/main/AndroidManifest.xml');
const PATCH_SCRIPT = join(ROOT, 'scripts/patch_android.mjs');

const read = (path) => readFileSync(path, 'utf8');

function wwwFiles(...extensions) {
  const files = readdirSync(join(ROOT, 'www'), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && extensions.includes(extname(entry.name)))
    .map((entry) => join(entry.parentPath, entry.name));
  assert.ok(files.length > 0, `www/에 ${extensions.join(', ')} 파일이 없음`);
  return files;
}

function findMatches(files, pattern) {
  return files
    .filter((file) => pattern.test(read(file)))
    .map((file) => relative(ROOT, file));
}

function countBy(rows, key) {
  const counts = {};
  for (const row of rows) counts[row[key]] = (counts[row[key]] ?? 0) + 1;
  return counts;
}

function assertUnique(values, label) {
  const duplicates = values.filter((value, index) => values.indexOf(value) !== index);
  assert.deepEqual(duplicates, [], `${label} 중복`);
}

test('S-01 기본 레시피 60종의 개수·분류·가루 합계·이름', () => {
  assert.equal(RECIPES.length, 60);
  assert.deepEqual(countBy(RECIPES, 'category'), {
    bread: 12,
    sweetbread: 12,
    cake: 12,
    cookie: 12,
    tart: 12,
  });
  for (const key of ['id', 'name', 'nameEn']) assertUnique(RECIPES.map((r) => r[key]), key);
  for (const recipe of RECIPES) {
    const flourPct = recipe.items
      .filter((item) => item.category === 'flour')
      .reduce((sum, item) => sum + item.pct, 0);
    assert.ok(Math.abs(flourPct - 100) <= 0.5, `${recipe.id} 가루 합계 ${flourPct}%`);
    assert.ok(recipe.items.length >= 4, `${recipe.id} 재료 ${recipe.items.length}개`);
  }
});

test('S-02 재료 밀도 45종의 개수·분류·양수 값', () => {
  assert.equal(INGREDIENTS.length, 45);
  assert.deepEqual(countBy(INGREDIENTS, 'category'), {
    flour: 12,
    sugar: 8,
    fat_dairy: 10,
    liquid_egg: 7,
    other: 8,
  });
  assertUnique(INGREDIENTS.map((row) => row.id), 'id');
  for (const row of INGREDIENTS) {
    assert.ok(row.gPerCup > 0 && row.gPerMl > 0, `${row.id} 밀도가 양수가 아님`);
    assert.ok(Math.abs(row.gPerMl - row.gPerCup / 240) <= 0.0005 + 1e-9, `${row.id} gPerMl 불일치`);
  }
});

test('S-03 팬 프리셋 20종의 개수·모양·치수', () => {
  assert.equal(PANS.length, 20);
  assert.deepEqual(
    [...new Set(PANS.map((pan) => pan.shape))].sort(),
    ['chiffon', 'pound', 'rect', 'round', 'square'],
  );
  assertUnique(PANS.map((pan) => pan.id), 'id');
  for (const pan of PANS) {
    const result = calcPanVolume(pan);
    assert.equal(result.ok, true, `${pan.id} ${result.error}`);
  }
});

test('S-04 www/에 외부 URL 없음', () => {
  assert.deepEqual(findMatches(wwwFiles('.html', '.js', '.css'), /https?:\/\//i), []);
});

test('S-05 www/에 네트워크 호출 없음', () => {
  const networkCall = /\bfetch\s*\(|\bXMLHttpRequest\b|\bWebSocket\b|\bsendBeacon\b/;
  assert.deepEqual(findMatches(wwwFiles('.js'), networkCall), []);
});

test('S-06 광고·결제·분석 의존성 없음', () => {
  const files = [join(ROOT, 'package.json'), BUILD_GRADLE].filter((file) => existsSync(file));
  for (const file of files) {
    const text = read(file).toLowerCase();
    for (const word of ['admob', 'play-services-ads', 'billing', 'firebase']) {
      assert.equal(text.includes(word), false, `${relative(ROOT, file)}에 ${word} 포함`);
    }
  }
});

test('S-07 Android 권한 0개', () => {
  if (existsSync(MANIFEST)) {
    const count = (read(MANIFEST).match(/<uses-permission/g) ?? []).length;
    assert.equal(count, 0, 'node scripts/patch_android.mjs를 먼저 실행하세요');
    return;
  }
  assert.ok(existsSync(PATCH_SCRIPT));
  const script = read(PATCH_SCRIPT);
  assert.ok(script.includes('uses-permission'));
  assert.ok(script.includes('INTERNET'));
});

test('S-08 앱 ID 일치', () => {
  assert.equal(JSON.parse(read(join(ROOT, 'capacitor.config.json'))).appId, APP_ID);
  if (existsSync(BUILD_GRADLE)) {
    const applicationId = /applicationId\s*=?\s*["']([^"']+)["']/.exec(read(BUILD_GRADLE))?.[1];
    assert.equal(applicationId, APP_ID);
  } else {
    assert.ok(read(PATCH_SCRIPT).includes(APP_ID));
  }
});

test('S-09 개인정보처리방침의 문의처·시행일', () => {
  const policy = read(join(ROOT, 'PRIVACY.md'));
  assert.ok(policy.includes('schato0904@gmail.com'));
  assert.ok(policy.includes('2026-12-26'));
});

test('S-10 app.js에 innerHTML 사용 없음', () => {
  assert.equal(read(join(ROOT, 'www/js/app.js')).includes('.innerHTML'), false);
});
