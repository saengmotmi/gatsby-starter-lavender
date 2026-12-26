import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";

const BLOG = "content/blog";
const markdownFiles = fs.readdirSync(BLOG, { recursive: true }).filter((file) => file.endsWith(".md"));
const imagePattern = /!\[[^\]]*\]\(\s*<?([^)\s>]+)|<(?:img|video|source)\b[^>]*?\bsrc="([^"]+)"/g;
const images = markdownFiles.flatMap((file) => {
  const markdown = fs.readFileSync(path.join(BLOG, file), "utf8").replace(/```[\s\S]*?```/g, "");
  return [...markdown.matchAll(imagePattern)].map((match) => ({ file, src: match[1] ?? match[2] }));
});

// 서명이 만료되는 노션 주소와 예전 Gatsby 빌드가 만든 주소는 지금 보여도 곧 깨진다
const expiring = /file\.notion\.so|secure\.notion-static\.com|prod-files-secure|[?&]X-Amz-Expires=|\/static\/[0-9a-f]{32}\//;

test("글에 곧 만료되는 이미지나 동영상 주소가 없다", () => {
  assert.ok(images.length > 0);
  assert.deepEqual(images.filter(({ src }) => expiring.test(src)), []);
});

test("글이 가리키는 저장소 안의 이미지와 동영상이 모두 있다", () => {
  const missing = images.filter(({ file, src }) => {
    if (/^(https?:|data:|\/)/.test(src)) return false;
    return !fs.existsSync(path.join(BLOG, path.dirname(file), decodeURIComponent(src)));
  });
  assert.deepEqual(missing, []);
});
