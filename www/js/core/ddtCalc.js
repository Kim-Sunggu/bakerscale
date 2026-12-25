// 희망 반죽 온도(DDT)에 맞는 물 온도 계산 (DOM 비의존 순수 함수, 단위 °C)

const REQUIRED = [
  ['desiredDoughTemp', '희망 반죽 온도'],
  ['roomTemp', '실내 온도'],
  ['flourTemp', '밀가루 온도'],
  ['frictionFactor', '마찰계수'],
];

const COLD_WARNING = '물 온도가 0°C 이하입니다. 얼음물(또는 냉수)을 사용하세요.';
const HOT_WARNING = '물 온도가 60°C 이상입니다. 미온수로 낮추어 사용하세요.';

function isNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function round1(value) {
  const rounded = Math.round(Number((value * 10).toPrecision(13))) / 10;
  return rounded === 0 ? 0 : rounded; // -0 방지
}

export function calcWaterTemp(input) {
  for (const [key, label] of REQUIRED) {
    if (!isNumber(input?.[key])) {
      return { ok: false, error: `${label}을(를) 숫자로 입력하세요.` };
    }
  }
  const { desiredDoughTemp, roomTemp, flourTemp, frictionFactor, prefermentTemp } = input;
  const hasPreferment = isNumber(prefermentTemp);
  const multiplier = hasPreferment ? 4 : 3;
  const waterTemp = round1(
    desiredDoughTemp * multiplier -
      roomTemp -
      flourTemp -
      frictionFactor -
      (hasPreferment ? prefermentTemp : 0),
  );

  let warning = null;
  if (waterTemp <= 0) warning = COLD_WARNING;
  else if (waterTemp >= 60) warning = HOT_WARNING;

  return { ok: true, waterTemp, multiplier, warning };
}
