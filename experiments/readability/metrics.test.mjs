import assert from "node:assert/strict";
import { test } from "node:test";

import { METRICS, median, passes } from "./metrics.mjs";

const metric = (id) => METRICS.find((item) => item.id === id);

test("기준의 경계값은 통과하고 벗어난 값은 실패한다", () => {
  assert.equal(passes(metric("lineHeight"), 1.5), true);
  assert.equal(passes(metric("lineHeight"), 1.45), false);
  assert.equal(passes(metric("accentHues"), 1), true);
  assert.equal(passes(metric("accentHues"), 2), false);
});

test("측정하지 못한 값은 통과로 치지 않는다", () => {
  assert.equal(passes(metric("lineHeight"), null), null);
});

test("기준이 없는 참고 지표는 합격도 불합격도 아니다", () => {
  assert.equal(passes(metric("charsPerLine"), 61), null);
});

test("중앙값은 측정하지 못한 글을 건너뛴다", () => {
  assert.equal(median([3, null, 1, undefined, 2]), 2);
  assert.equal(median([1, 2, 3, 4]), 2.5);
  assert.equal(median([]), null);
});
