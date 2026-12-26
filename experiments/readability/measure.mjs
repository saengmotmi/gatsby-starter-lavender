/**
 * 사용법: node experiments/readability/measure.mjs <출력.json> <이름=URL목록.json 또는 이름=URL,URL> ...
 * 다른 블로그의 본문은 저장하지 않고 수치만 남긴다.
 */
import fs from "node:fs/promises";
import { chromium } from "@playwright/test";

import { METRICS, median } from "./metrics.mjs";
import { probePage } from "./page-probe.mjs";

const VIEWPORTS = { desktop: { width: 1280, height: 900 }, mobile: { width: 390, height: 844 } };

async function measurePage(context, url) {
  const page = await context.newPage();
  try {
    await page.goto(url, { waitUntil: "load", timeout: 45_000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(600);
    const result = await page.evaluate(probePage);
    if (!result?.fontSize || result.hangul < 0.5) return { url, skipped: result ? "본문 문단 부족 또는 한글 비율 낮음" : "본문 없음" };
    return { url, ...result };
  } finally {
    await page.close();
  }
}

export async function measureSites(sites, { limit = Number(process.env.READABILITY_LIMIT ?? 10) } = {}) {
  const browser = await chromium.launch();
  const report = {};
  try {
    await Promise.all(Object.entries(sites).map(async ([name, urls]) => {
      report[name] = {};
      for (const [viewportName, viewport] of Object.entries(VIEWPORTS)) {
        const context = await browser.newContext({ viewport, locale: "ko-KR", colorScheme: "light", reducedMotion: "reduce" });
        const pages = [];
        for (const url of urls) {
          if (pages.filter((page) => !page.skipped).length >= limit) break;
          pages.push(await measurePage(context, url).catch((error) => ({ url, skipped: error.message.split("\n")[0] })));
        }
        await context.close();
        const used = pages.filter((page) => !page.skipped);
        const ids = [...METRICS.map(({ id }) => id), "fontSize", "inlineCodeSize"];
        const values = Object.fromEntries(ids.map((id) => [id, median(used.map((page) => page[id]))]));
        // 목록은 일부 글에 몰려 있어 중앙값이 문제를 가린다. 전체 글자 수 기준으로 합산한다.
        const total = (key) => used.reduce((sum, page) => sum + page[key], 0);
        values.tightTextShare = used.length ? (total("tightLength") / total("textLength")) * 100 : null;
        report[name][viewportName] = { count: used.length, values, pages };
      }
    }));
  } finally {
    await browser.close();
  }
  return report;
}

if (import.meta.filename === process.argv[1]) {
  const [output, ...pairs] = process.argv.slice(2);
  if (!output || !pairs.length) throw new Error("Usage: measure.mjs <output.json> <name=urls.json|name=url,url> ...");
  const sites = {};
  for (const pair of pairs) {
    const at = pair.indexOf("=");
    const [name, source] = [pair.slice(0, at), pair.slice(at + 1)];
    sites[name] = source.endsWith(".json") ? JSON.parse(await fs.readFile(source, "utf8")) : source.split(",");
  }
  await fs.writeFile(output, JSON.stringify(await measureSites(sites), null, 2) + "\n");
}
