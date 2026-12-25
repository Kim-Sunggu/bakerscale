// 레시피 검색·분류 필터 (DOM 비의존 순수 함수)

function normalize(text) {
  return String(text ?? '').toLowerCase().replace(/\s+/g, '');
}

export function filterRecipes(recipes, query, category) {
  const needle = normalize(query);
  const anyCategory = !category || category === 'all';

  return recipes.filter((recipe) => {
    if (!anyCategory && recipe.category !== category) return false;
    if (!needle) return true;
    return normalize(recipe.name + recipe.nameEn + recipe.tags.join(' ')).includes(needle);
  });
}
