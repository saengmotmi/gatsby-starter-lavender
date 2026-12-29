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
  return posts.filter((post) => !post.draft).map((post) => post.path);
}

export default {
  ssr: false,
  prerender: ({ getStaticPaths }) => {
    // 글 주소처럼 슬래시로 끝내야 화면을 옮길 때 찾는 이름(/essay/_.data)으로 데이터가 만들어진다
    const defaultPaths = getStaticPaths().map((staticPath) => (staticPath.endsWith("/") ? staticPath : `${staticPath}/`));
    const generatedPaths = getGeneratedPostPaths();
    return Array.from(new Set([...defaultPaths, ...generatedPaths]));
  },
} satisfies Config;
