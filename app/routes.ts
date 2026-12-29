import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  // 종류별 목록은 첫 화면과 같은 파일을 쓰고, 주소에 따라 담는 글만 다르다
  ...["tech", "essay", "fleeting"].map((type) => route(type, "routes/home.tsx", { id: `list-${type}` })),
  // 빌드가 끝나면 scripts/write-404.mjs가 이 페이지를 Netlify가 찾는 404.html로 옮긴다
  route("404", "routes/not-found.tsx"),
  route("*", "routes/post.tsx"),
] satisfies RouteConfig;
