import assert from "node:assert/strict";
import { test } from "node:test";

import { findPostList, isTypeTag, parsePostType } from "../../app/lib/post-types.ts";

test("종류를 적지 않았거나 예전 이름으로 적은 글은 기술 글이다", () => {
  assert.equal(parsePostType(undefined), "tech");
  assert.equal(parsePostType("article"), "tech");
  assert.equal(parsePostType(" Essay "), "essay");
  assert.equal(parsePostType("fleeting"), "fleeting");
});

test("잘못 적은 종류는 기술 글로 넘기지 않고 알린다", () => {
  assert.throws(() => parsePostType("esay"), /tech, essay, fleeting/);
  assert.throws(() => parsePostType("toString"), /tech, essay, fleeting/);
});

test("종류를 뜻하는 태그만 골라낸다", () => {
  assert.deepEqual(["Article", "Fleeting", "React", "Zettelkasten"].filter((tag) => !isTypeTag(tag)), ["React", "Zettelkasten"]);
});

test("목록 주소는 끝의 슬래시와 상관없이 찾고, 글 주소는 목록이 아니다", () => {
  assert.equal(findPostList("/")?.label, "All");
  assert.equal(findPostList("/essay")?.path, "/essay/");
  assert.equal(findPostList("/essay/")?.path, "/essay/");
  assert.equal(findPostList("/article/carpenters-life/"), undefined);
});
