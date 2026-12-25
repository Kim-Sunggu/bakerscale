// 백업 JSON 형식과 저장 배합의 정리·병합 규칙 (DOM 비의존 순수 함수)

const APP_ID = 'com.sgcodelab.bakerscale';
const BACKUP_VERSION = 1;

export const MAX_RECIPES = 200;

export const ITEM_CATEGORIES = [
  'flour',
  'liquid',
  'sugar',
  'fat',
  'egg',
  'dairy',
  'yeast',
  'salt',
  'other',
];

function isFilledString(value) {
  return typeof value === 'string' && value.trim() !== '';
}

function toAmount(value) {
  const number = typeof value === 'number' ? value : Number.NaN;
  return Number.isFinite(number) && number >= 0 ? number : 0;
}

export function serializeBackup(recipes) {
  return JSON.stringify(
    {
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      app: APP_ID,
      recipes,
    },
    null,
    2,
  );
}

export function validateBackupJson(rawText) {
  const fail = (error) => ({ ok: false, error });

  if (typeof rawText !== 'string') return fail('백업 내용이 텍스트가 아닙니다.');

  let data;
  try {
    data = JSON.parse(rawText);
  } catch {
    return fail('JSON 형식이 올바르지 않습니다. 백업 내용 전체를 붙여넣었는지 확인하세요.');
  }
  if (data?.version !== BACKUP_VERSION) return fail('지원하지 않는 백업 버전입니다.');
  if (!Array.isArray(data.recipes)) return fail('백업에 배합 목록이 없습니다.');

  const bad = data.recipes.findIndex(
    (recipe) =>
      !isFilledString(recipe?.id) || !isFilledString(recipe?.name) || !Array.isArray(recipe?.items),
  );
  if (bad >= 0) return fail(`${bad + 1}번째 배합에 필요한 정보(id, 이름, 재료)가 없습니다.`);

  return { ok: true, version: BACKUP_VERSION, recipes: data.recipes };
}

// 저장소나 백업에서 읽은 배합을 화면이 기대하는 형태로 맞춘다. 살릴 수 없으면 null.
export function normalizeRecipe(raw) {
  if (!isFilledString(raw?.id) || !isFilledString(raw?.name) || !Array.isArray(raw?.items)) {
    return null;
  }
  return {
    id: raw.id,
    name: raw.name.trim(),
    mode: raw.mode === 'grams' ? 'grams' : 'pct',
    flourWeight: toAmount(raw.flourWeight) || 500,
    savedAt: isFilledString(raw.savedAt) ? raw.savedAt : '',
    items: raw.items
      .filter((item) => item !== null && typeof item === 'object')
      .map((item) => ({
        name: typeof item.name === 'string' ? item.name : '',
        pct: toAmount(item.pct),
        grams: toAmount(item.grams),
        category: ITEM_CATEGORIES.includes(item.category) ? item.category : 'other',
      })),
  };
}

// 기존 배합은 그대로 두고 가져온 배합을 덧붙인다. 완전히 같은 배합은 건너뛰고,
// id만 같고 내용이 다르면 새 id를 받아 둘 다 남긴다.
export function mergeRecipes(current, incoming, createId) {
  const merged = [...current];
  const byId = new Map(current.map((recipe) => [recipe.id, recipe]));
  let added = 0;

  for (const raw of incoming) {
    const recipe = normalizeRecipe(raw);
    if (!recipe) continue;
    const existing = byId.get(recipe.id);
    if (existing) {
      if (JSON.stringify(normalizeRecipe(existing)) === JSON.stringify(recipe)) continue;
      recipe.id = createId();
    }
    byId.set(recipe.id, recipe);
    merged.push(recipe);
    added += 1;
  }
  return { recipes: merged, added, skipped: incoming.length - added };
}
