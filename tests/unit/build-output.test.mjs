import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";

import { postLists, postTypeLabels } from "../../app/lib/post-types.ts";

const BUILD = path.resolve("build/client");
const read = (file) => fs.readFileSync(path.join(BUILD, file), "utf8");
const posts = JSON.parse(fs.readFileSync("app/generated/posts.json", "utf8"));
const published = posts.filter((post) => !post.draft);
const typeByPath = new Map(published.map((post) => [post.path, post.type]));

test("모든 글의 이전/다음 링크는 같은 종류의 공개 글을 가리킨다", () => {
  let links = 0;
  for (const post of published) {
    const nav = read(`${post.path}index.html`).match(/<nav[^>]*aria-label="이전 글과 다음 글"[\s\S]*?<\/nav>/)?.[0] ?? "";
    for (const [, href] of nav.matchAll(/href="([^"]+)"/g)) {
      assert.equal(typeByPath.get(decodeURIComponent(href)), post.type, `${post.path} → ${href}`);
      links++;
    }
  }
  assert.ok(links > 0);
});

test("목록마다 정해진 종류의 공개 글만 빠짐없이 담고, 섞인 목록에만 종류를 적는다", () => {
  for (const { path: listPath, types } of postLists) {
    const html = read(`${listPath}index.html`);
    const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
    const listed = [...main.matchAll(/<a\b[^>]*\bitemProp="url"[^>]*>/gi)].map(([tag]) => decodeURIComponent(tag.match(/href="([^"]+)"/)[1]));
    const expected = published.filter((post) => types.includes(post.type));
    assert.ok(expected.length > 0, listPath);
    assert.deepEqual(listed.sort(), expected.map((post) => post.path).sort(), listPath);
    for (const type of ["tech", "essay"]) {
      const labels = main.split(`<span>${postTypeLabels[type]}</span>`).length - 1;
      assert.equal(labels, types.length > 1 ? expected.filter((post) => post.type === type).length : 0, `${listPath} ${type}`);
    }
    assert.match(html, /<h1\b/, listPath);
    assert.ok(html.includes(`aria-current="page"`), listPath);
    assert.ok(fs.existsSync(path.join(BUILD, listPath, "_.data")), listPath);
  }
});

test("글 화면의 종류는 같은 종류의 목록으로 이어지고, 태그에 되풀이되지 않는다", () => {
  for (const post of published) {
    const header = read(`${post.path}index.html`).match(/<article\b[\s\S]*?<\/header>/)[0];
    const label = postTypeLabels[post.type];
    assert.match(header, new RegExp(`<a[^>]*href="/${post.type}/"[^>]*>${label}</a>`), post.path);
    assert.doesNotMatch(header, /<li[^>]*>(?:Article|Tech|Essay|Fleeting)<\/li>/, post.path);
  }
});

test("draft와 비공개 글은 빌드 결과물에 남지 않는다", () => {
  const files = fs.readdirSync(BUILD, { recursive: true }).filter((file) => /\.(html|js|xml|data)$/.test(file));
  for (const post of posts.filter((candidate) => candidate.draft)) {
    assert.ok(!fs.existsSync(path.join(BUILD, post.path)), post.path);
    assert.deepEqual(files.filter((file) => read(file).includes(post.id)), [], post.id);
  }
});

test("공유 제목과 RSS 제목에 날짜가 붙지 않는다", () => {
  for (const post of published) {
    assert.doesNotMatch(read(`${post.path}index.html`), /property="og:title" content="\d{4}-\d{2}-\d{2}\s/, post.path);
  }
  assert.doesNotMatch(read("rss.xml"), /<title>\d{4}-\d{2}-\d{2}\s/);
});

test("404.html은 라우터 스크립트 없이 홈으로 가는 링크를 준다", () => {
  const html = read("404.html");
  assert.match(html, /페이지를 찾을 수 없습니다/);
  assert.match(html, /href="\/"/);
  assert.doesNotMatch(html, /type="module"|modulepreload|__reactRouter/);
});

test("저장소 안의 사진은 모두 크기를 미리 알려 화면이 밀리지 않는다", () => {
  const images = published.flatMap((post) =>
    [...post.html.matchAll(/<img\b[^>]*\bsrc="\/content\/blog\/[^"]+\.(?:png|jpe?g|webp|gif|avif)"[^>]*>/gi)].map(([tag]) => tag)
  );
  assert.ok(images.length > 0);
  assert.deepEqual(images.filter((tag) => !/\bwidth="\d+"/.test(tag) || !/\bheight="\d+"/.test(tag)), []);
});

test("글 페이지마다 h1은 글 제목 하나뿐이다", () => {
  const wrong = published.filter((post) => read(`${post.path}index.html`).match(/<h1\b/g)?.length !== 1);
  assert.deepEqual(wrong.map((post) => post.path), []);
});

test("사이트맵 주소는 모두 인코딩되어 있고 공개 글을 빠짐없이 담는다", () => {
  const locs = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => loc);
  assert.deepEqual(locs.filter((loc) => !/^[\x21-\x7e]+$/.test(loc)), []);
  assert.deepEqual(
    locs.map((loc) => decodeURI(new URL(loc).pathname)).sort(),
    [...postLists.map((list) => list.path), ...published.map((post) => post.path)].sort()
  );
});

test("글 안에서 이 블로그로 가는 링크와 이미지가 모두 실제로 있다", () => {
  const { siteUrl } = JSON.parse(fs.readFileSync("site.config.json", "utf8"));
  const htmlByPath = new Map(published.map((post) => [post.path, post.html]));
  const broken = [];
  for (const post of published) {
    for (const [, raw] of post.html.matchAll(/<(?:a|img)\b[^>]*?\b(?:href|src)="([^"]+)"/g)) {
      const url = new URL(raw.replaceAll("&#x26;", "&"), `${siteUrl}${post.path}`);
      if (url.origin !== new URL(siteUrl).origin) continue;
      const pathname = decodeURIComponent(url.pathname);
      const target = htmlByPath.get(pathname.endsWith("/") ? pathname : `${pathname}/`);
      const id = decodeURIComponent(url.hash.slice(1));
      const found = target === undefined ? fs.existsSync(path.join(BUILD, pathname)) : !id || target.includes(`id="${id}"`);
      if (!found) broken.push(`${post.path} → ${raw}`);
    }
  }
  assert.deepEqual(broken, []);
});

test("본문 제목은 단계를 건너뛰지 않는다", () => {
  const skipped = published.filter((post) => {
    const levels = [...read(`${post.path}index.html`).matchAll(/<h([1-6])\b/g)].map(([, level]) => Number(level));
    return levels.some((level, index) => index > 0 && level > levels[index - 1] + 1);
  });
  assert.deepEqual(skipped.map((post) => post.path), []);
});

test("소제목 옆 링크 아이콘은 화면 낭독기와 Tab 이동에서 빠진다", () => {
  const anchors = published.flatMap((post) => post.html.match(/<a\b[^>]*\bclass="heading-anchor"[^>]*>/g) ?? []);
  assert.ok(anchors.length > 0);
  assert.deepEqual(anchors.filter((tag) => !/aria-hidden="true"/.test(tag) || !/tabindex="-1"/.test(tag)), []);
});
