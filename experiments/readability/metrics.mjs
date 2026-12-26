/**
 * 가독성 지표 정의. target이 없는 지표는 참고용이며 합격 여부에 쓰지 않는다.
 * 근거와 한계는 docs/benchmarks/readability/README.md 참고.
 */
export const METRICS = [
  {
    id: "lineHeight",
    label: "본문 행간 (글자 크기 대비)",
    unit: "배",
    basis: "표준",
    target: { min: 1.5 },
  },
  {
    id: "paragraphAdvance",
    label: "문단 사이 거리 (한 줄 간격 대비)",
    unit: "배",
    basis: "표준",
    target: { min: 2.5 },
  },
  {
    id: "charsPerLine",
    label: "한 줄 글자 수",
    unit: "자",
    basis: "참고",
    viewports: ["desktop"],
  },
  {
    id: "lineEndGap",
    label: "줄 끝에 남는 빈칸",
    unit: "자",
    basis: "요구사항",
    target: { max: 1 },
  },
  {
    id: "tightTextShare",
    label: "행간 1.5배 미만으로 조판된 본문 비율",
    unit: "%",
    basis: "표준",
    target: { max: 0 },
  },
  { id: "contrast", label: "본문 명암비", unit: ":1", basis: "표준", target: { min: 7 } },
  {
    id: "accentHues",
    label: "무채색이 아닌 색상 계열 수",
    unit: "개",
    basis: "요구사항",
    target: { max: 1 },
  },
  {
    id: "inlineCodeContrast",
    label: "인라인 코드 배경이 지면에서 튀는 정도",
    unit: ":1",
    basis: "관례",
    target: { max: 1.3 },
  },
  {
    id: "headingProximity",
    label: "소제목 위 여백 ÷ 아래 여백",
    unit: "배",
    basis: "관례",
    target: { min: 1.5 },
  },
  {
    id: "firstBodyScreens",
    label: "첫 본문 문단까지의 거리",
    unit: "화면",
    basis: "관례",
    target: { max: 0.5 },
  },
];

export function passes(metric, value) {
  if (!metric.target || value === null || value === undefined) return null;
  const { min, max } = metric.target;
  const epsilon = 0.005;
  return (min === undefined || value >= min - epsilon) && (max === undefined || value <= max + epsilon);
}

export function median(values) {
  const sorted = values.filter((value) => Number.isFinite(value)).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const middle = sorted.length >> 1;
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}
