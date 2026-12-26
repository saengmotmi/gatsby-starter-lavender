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

test("글의 이미지와 동영상은 외부 사이트에 기대지 않고 저장소 안에 있다", () => {
  assert.ok(images.length > 0);
  assert.deepEqual(images.filter(({ src }) => /^(https?:)?\/\//.test(src)), []);
});

test("글이 가리키는 저장소 안의 이미지와 동영상이 모두 있다", () => {
  const missing = images.filter(({ file, src }) => {
    if (/^(https?:|data:|\/)/.test(src)) return false;
    return !fs.existsSync(path.join(BLOG, path.dirname(file), decodeURIComponent(src)));
  });
  assert.deepEqual(missing, []);
});
