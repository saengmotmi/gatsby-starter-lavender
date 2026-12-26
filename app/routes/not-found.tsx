import NotFound from "~/components/NotFound";
import siteConfig from "~/lib/site-config";

export function meta() {
  return [{ title: `페이지를 찾을 수 없습니다 | ${siteConfig.title}` }, { name: "robots", content: "noindex" }];
}

export default NotFound;
