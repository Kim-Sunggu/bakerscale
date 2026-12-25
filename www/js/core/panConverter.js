// 팬 면적·부피와 배수 계산 (DOM 비의존 순수 함수, 길이 단위 cm)

function roundTo(value, digits) {
  const unit = 10 ** digits;
  return Math.round(Number((value * unit).toPrecision(13))) / unit;
}

const round2 = (value) => roundTo(value, 2);
const round3 = (value) => roundTo(value, 3);

const DIMENSION_LABELS = {
  d: '지름',
  w: '가로',
  l: '세로',
  h: '높이',
  innerD: '가운데 기둥 지름',
};

// 모양별로 필요한 치수. 화면의 직접 입력 칸도 이 목록으로 만든다.
export const SHAPE_FIELDS = {
  round: ['d', 'h'],
  square: ['w', 'h'],
  rect: ['w', 'l', 'h'],
  pound: ['w', 'l', 'h'],
  chiffon: ['d', 'innerD', 'h'],
};

function rawArea(spec) {
  switch (spec.shape) {
    case 'round':
      return (Math.PI * spec.d ** 2) / 4;
    case 'chiffon':
      return (Math.PI * (spec.d ** 2 - spec.innerD ** 2)) / 4;
    case 'square':
      return spec.w ** 2;
    default:
      return spec.w * spec.l;
  }
}

function measure(spec) {
  if (!spec || !Object.hasOwn(SHAPE_FIELDS, spec.shape)) {
    return { ok: false, error: '지원하지 않는 팬 모양입니다.' };
  }
  for (const field of SHAPE_FIELDS[spec.shape]) {
    const value = spec[field];
    if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
      return { ok: false, error: `${DIMENSION_LABELS[field]}은(는) 0보다 큰 숫자여야 합니다.` };
    }
  }
  if (spec.shape === 'chiffon' && spec.innerD >= spec.d) {
    return { ok: false, error: '가운데 기둥 지름은 팬 지름보다 작아야 합니다.' };
  }
  const area = rawArea(spec);
  return { ok: true, area, volume: area * spec.h };
}

export function calcPanVolume(spec) {
  const result = measure(spec);
  if (!result.ok) return result;
  return { ok: true, area: round2(result.area), volume: round2(result.volume) };
}

export function calcPanFactor(sourceSpec, targetSpec, useHeight = false) {
  const source = measure(sourceSpec);
  if (!source.ok) return { ok: false, error: `원본 팬: ${source.error}` };
  const target = measure(targetSpec);
  if (!target.ok) return { ok: false, error: `목표 팬: ${target.error}` };

  const metric = useHeight ? 'volume' : 'area';
  const factor = round3(target[metric] / source[metric]);
  if (!Number.isFinite(factor) || factor <= 0) {
    return { ok: false, error: '두 팬의 크기 차이가 너무 커서 배수를 계산할 수 없습니다.' };
  }
  return {
    ok: true,
    factor,
    sourceMetric: round2(source[metric]),
    targetMetric: round2(target[metric]),
  };
}
