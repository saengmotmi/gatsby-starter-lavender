import assert from "node:assert/strict";
import { test } from "node:test";

import { findAdjacentPosts } from "../../app/lib/adjacent-posts.ts";

const post = (path, type, draft = false) => ({ path, title: path, type, draft });
const posts = [post("t3", "tech"), post("e2", "essay"), post("f2", "fleeting"), post("hidden", "tech", true), post("t2", "tech"), post("f1", "fleeting"), post("e1", "essay"), post("t1", "tech")];
const around = (path) => {
  const { previousPost, nextPost } = findAdjacentPosts(posts, path);
  return [previousPost?.path ?? null, nextPost?.path ?? null];
};

test("이전/다음 글은 같은 종류 안에서만 찾는다", () => {
  assert.deepEqual(around("t2"), ["t1", "t3"]);
  assert.deepEqual(around("e2"), ["e1", null]);
  assert.deepEqual(around("e1"), [null, "e2"]);
  assert.deepEqual(around("f2"), ["f1", null]);
  assert.deepEqual(around("f1"), [null, "f2"]);
});

test("draft와 비공개 글은 건너뛰고, 자기 자신이 숨은 글이면 아무것도 주지 않는다", () => {
  assert.deepEqual(around("t3"), ["t2", null]);
  assert.deepEqual(around("hidden"), [null, null]);
  assert.deepEqual(around("missing"), [null, null]);
});
