/**
 * 가독성 지표 정의. 기준값은 비교 대상 블로그가 아니라 외부 표준과 실험에서 가져온다.
 * 근거와 한계는 docs/benchmarks/readability/README.md 참고.
 */
export const METRICS = [
  {
    id: "lineHeight",
    label: "본문 행간 (글자 크기 대비)",
    unit: "배",
    basis: "표준+실험",
    target: { min: 1.5, best: 2.0 },
    better: "near-best",
  },
  {
    id: "paragraphAdvance",
    label: "문단 사이 거리 (한 줄 간격 대비)",
    unit: "배",
    basis: "표준",
    target: { min: 2.5 },
    better: "higher",
  },
  {
    id: "charsPerLine",
    label: "한 줄 글자 수",
    unit: "자",
    basis: "실험",
    target: { max: 50 },
    better: "lower",
    viewports: ["desktop"],
  },
  {
    id: "tightTextShare",
    label: "행간 1.5배 미만으로 조판된 본문 비율",
    unit: "%",
    basis: "표준",
    target: { max: 0 },
    better: "lower",
  },
  { id: "contrast", label: "본문 명암비", unit: ":1", basis: "표준", target: { min: 7 }, better: "pass-only" },
  {
    id: "accentHues",
    label: "무채색이 아닌 색상 계열 수",
    unit: "개",
    basis: "요구사항",
    target: { max: 1 },
    better: "lower",
  },
  {
    id: "inlineCodeContrast",
    label: "인라인 코드 배경이 지면에서 튀는 정도",
    unit: ":1",
    basis: "관례",
    target: { max: 1.3 },
    better: "lower",
  },
  {
    id: "headingProximity",
    label: "소제목 위 여백 ÷ 아래 여백",
    unit: "배",
    basis: "관례",
    target: { min: 1.5 },
    better: "higher",
  },
  {
    id: "firstBodyScreens",
    label: "첫 본문 문단까지의 거리",
    unit: "화면",
    basis: "관례",
    target: { max: 0.5 },
    better: "lower",
  },
];

export function passes(metric, value) {
  if (value === null || value === undefined) return null;
  const { min, max } = metric.target;
  const epsilon = 0.005;
  return (min === undefined || value >= min - epsilon) && (max === undefined || value <= max + epsilon);
}

/** 두 값 중 어느 쪽이 기준에 더 가까운가. -1: a가 나음, 1: b가 나음, 0: 같음 */
export function compare(metric, a, b) {
  if (a === null || b === null || a === undefined || b === undefined) return 0;
  if (metric.better === "pass-only") return Number(passes(metric, b)) - Number(passes(metric, a));
  const cost = (value) => {
    if (metric.better === "near-best") return Math.abs(metric.target.best - value);
    return metric.better === "higher" ? -value : value;
  };
  const difference = cost(a) - cost(b);
  return Math.abs(difference) < 0.01 ? 0 : Math.sign(difference);
}

export function median(values) {
  const sorted = values.filter((value) => Number.isFinite(value)).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const middle = sorted.length >> 1;
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}
