import assert from "node:assert/strict";
import { test } from "node:test";

import { METRICS, compare, median, passes } from "./metrics.mjs";

const metric = (id) => METRICS.find((item) => item.id === id);

test("기준의 경계값은 통과하고 벗어난 값은 실패한다", () => {
  assert.equal(passes(metric("lineHeight"), 1.5), true);
  assert.equal(passes(metric("lineHeight"), 1.45), false);
  assert.equal(passes(metric("charsPerLine"), 50), true);
  assert.equal(passes(metric("charsPerLine"), 51), false);
});

test("측정하지 못한 값은 통과로 치지 않는다", () => {
  assert.equal(passes(metric("lineHeight"), null), null);
});

test("행간은 클수록이 아니라 최적값에 가까울수록 낫다", () => {
  assert.equal(compare(metric("lineHeight"), 1.8, 1.6), -1);
  assert.equal(compare(metric("lineHeight"), 2.6, 1.8), 1);
});

test("중앙값은 측정하지 못한 글을 건너뛴다", () => {
  assert.equal(median([3, null, 1, undefined, 2]), 2);
  assert.equal(median([1, 2, 3, 4]), 2.5);
  assert.equal(median([]), null);
});
