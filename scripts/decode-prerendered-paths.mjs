/**
 * React Router 8.5는 한글이나 공백이 있는 주소의 파일을 %EA%B0%80처럼 인코딩된 이름으로 쓴다.
 * 정적 호스팅은 주소를 디코딩해서 파일을 찾으므로 그대로 두면 404가 된다.
 * https://github.com/remix-run/react-router/pull/16011 이 릴리스되면 이 단계를 지운다.
 */
import fs from "node:fs/promises";
import path from "node:path";

const BUILD_DIR = path.resolve("build/client");
const entries = await fs.readdir(BUILD_DIR, { recursive: true });

// 안쪽부터 바꿔야 바깥 폴더의 이름이 바뀌어도 경로가 어긋나지 않는다
const encoded = entries
  .filter((entry) => /%[0-9A-F]{2}/i.test(path.basename(entry)))
  .sort((a, b) => b.split(path.sep).length - a.split(path.sep).length);

let renamed = 0;
for (const entry of encoded) {
  const name = decodeURIComponent(path.basename(entry));
  if (/[/\\]/.test(name)) continue;
  await fs.rename(path.join(BUILD_DIR, entry), path.join(BUILD_DIR, path.dirname(entry), name));
  renamed++;
}

console.log(`Prerendered paths: decoded ${renamed} names`);
