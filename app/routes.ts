import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  // 빌드가 끝나면 scripts/write-404.mjs가 이 페이지를 Netlify가 찾는 404.html로 옮긴다
  route("404", "routes/not-found.tsx"),
  route("*", "routes/post.tsx"),
] satisfies RouteConfig;
