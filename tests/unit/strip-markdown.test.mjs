import assert from "node:assert/strict";
import { test } from "node:test";

import { stripMarkdown } from "../../scripts/strip-markdown.mjs";

test("HTML 태그는 지우고 코드로 감싼 말은 남긴다", () => {
  const markdown = '<div align="center">\n<img src="./a-b.png" />\n</div>\n<br>\n\n오늘은 `데이터 타입`에 대한 이야기를 해보자.';
  assert.equal(stripMarkdown(markdown), "오늘은 데이터 타입에 대한 이야기를 해보자.");
});

test("꺾쇠로 감싼 책 제목과 코드 속 태그는 남긴다", () => {
  assert.equal(stripMarkdown("- 켄트 벡의 <Tidy First>를 읽었다"), "켄트 벡의 <Tidy First>를 읽었다");
  assert.equal(stripMarkdown("`<template>` 태그"), "<template> 태그");
});

test("제목, 인용, 목록, 강조 기호만 지우고 낱말 속 기호는 남긴다", () => {
  assert.equal(stripMarkdown("## 1. 제목\n\n> **server-side** 렌더링\n\n- [링크](https://a.b)"), "1. 제목 server-side 렌더링 링크");
});
