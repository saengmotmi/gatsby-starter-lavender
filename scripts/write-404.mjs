import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

/**
 * 404.html은 어떤 주소에서든 열린다. 라우터가 /404로 렌더한 HTML을 다른 주소에서 hydration하면 어긋나므로
 * 라우터 스크립트를 떼어 내고, 테마를 고르는 인라인 스크립트처럼 주소와 무관한 것만 남긴다.
 */
export function stripRouterScripts(html) {
  return html
    .replace(/<link\b[^>]*\brel="modulepreload"[^>]*>/g, "")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, (tag) =>
      /^<script\b[^>]*\btype="module"/.test(tag) || tag.includes("__reactRouter") ? "" : tag
    );
}

export async function write404(root = "build/client") {
  const directory = path.resolve(root);
  const html = await fs.readFile(path.join(directory, "404", "index.html"), "utf8");
  await fs.writeFile(path.join(directory, "404.html"), stripRouterScripts(html));
  await fs.rm(path.join(directory, "404"), { recursive: true });
  console.log("404 page: wrote 404.html");
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  await write404(process.argv[2]);
}
