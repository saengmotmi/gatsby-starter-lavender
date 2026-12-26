import assert from "node:assert/strict";
import { test } from "node:test";

import { findAdjacentPosts } from "../../app/lib/adjacent-posts.ts";

const post = (path, type, draft = false) => ({ path, title: path, type, draft });
const posts = [post("a3", "article"), post("f2", "fleeting"), post("hidden", "article", true), post("a2", "article"), post("f1", "fleeting"), post("a1", "article")];
const around = (path) => {
  const { previousPost, nextPost } = findAdjacentPosts(posts, path);
  return [previousPost?.path ?? null, nextPost?.path ?? null];
};

test("이전/다음 글은 같은 종류 안에서만 찾는다", () => {
  assert.deepEqual(around("a2"), ["a1", "a3"]);
  assert.deepEqual(around("f2"), ["f1", null]);
  assert.deepEqual(around("f1"), [null, "f2"]);
});

test("draft와 비공개 글은 건너뛰고, 자기 자신이 숨은 글이면 아무것도 주지 않는다", () => {
  assert.deepEqual(around("a3"), ["a2", null]);
  assert.deepEqual(around("hidden"), [null, null]);
  assert.deepEqual(around("missing"), [null, null]);
});
