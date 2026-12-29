/**
 * 빌드 결과의 모든 article을 재고, 기준을 하나라도 벗어나면 실패한다.
 * 사용법: node experiments/readability/check.mjs [빌드 폴더] [결과.json]
 */
import fs from "node:fs/promises";

import { measureSites } from "./measure.mjs";
import { METRICS, passes } from "./metrics.mjs";
import { serveStatic } from "./static-server.mjs";

const [directory = "build/client", output] = process.argv.slice(2);
const posts = JSON.parse(await fs.readFile(new URL("../../app/generated/posts.json", import.meta.url), "utf8"));
const server = await serveStatic(directory);

let report;
try {
  const urls = posts.filter(({ type }) => type !== "fleeting").map(({ path }) => server.origin + encodeURI(path));
  report = (await measureSites({ blog: urls }, { limit: Infinity })).blog;
} finally {
  await server.close();
}

const failures = [];
for (const [viewport, { count, values, pages }] of Object.entries(report)) {
  console.log(`\n${viewport}: 글 ${count}편 측정, ${pages.length - count}편 제외`);
  if (!count) failures.push(`${viewport}: 측정된 글 없음`);
  for (const metric of METRICS) {
    if (metric.viewports && !metric.viewports.includes(viewport)) continue;
    const value = values[metric.id];
    if (!metric.target) {
      console.log(`  참고  ${metric.label}: ${value?.toFixed(2) ?? "측정 불가"}${metric.unit}`);
      continue;
    }
    const ok = passes(metric, value);
    const { min, max } = metric.target;
    const goal = min === undefined ? `${max} 이하` : `${min} 이상`;
    console.log(`  ${ok ? "통과" : "실패"}  ${metric.label}: ${value?.toFixed(2) ?? "측정 불가"}${metric.unit} (기준 ${goal})`);
    if (!ok) failures.push(`${viewport} ${metric.id}`);
  }
}

if (output) await fs.writeFile(output, JSON.stringify(report, null, 2).replaceAll(server.origin, "") + "\n");
if (failures.length) {
  console.error(`\n가독성 기준 미달: ${failures.join(", ")}`);
  process.exitCode = 1;
}
