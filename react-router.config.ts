import fs from "node:fs";
import path from "node:path";

import type { Config } from "@react-router/dev/config";

type GeneratedPost = {
  path: string;
  draft?: boolean;
};

function getGeneratedPostPaths(): string[] {
  const generatedPath = path.resolve("app/generated/posts.json");

  if (!fs.existsSync(generatedPath)) {
    return [];
  }

  const posts = JSON.parse(fs.readFileSync(generatedPath, "utf8")) as GeneratedPost[];
  // React Router 7.18은 끝에 /가 붙은 주소를 prerender 목록에서 찾지 못해 빌드가 멈춘다. 만들어지는 파일 경로는 같다.
  // https://github.com/remix-run/react-router/pull/16023 이 릴리스되면 /를 떼지 않아도 된다.
  return posts.filter((post) => !post.draft).map((post) => post.path.replace(/\/$/, ""));
}

export default {
  ssr: false,
  prerender: ({ getStaticPaths }) => {
    const defaultPaths = getStaticPaths();
    const generatedPaths = getGeneratedPostPaths();
    return Array.from(new Set([...defaultPaths, ...generatedPaths]));
  },
} satisfies Config;
