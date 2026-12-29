import type { Post } from "~/lib/post-types";

type AdjacentCandidate = Pick<Post, "path" | "title" | "type" | "draft">;

const toLink = (post: AdjacentCandidate | undefined) => (post ? { path: post.path, title: post.title } : null);

/** 같은 종류(tech, essay, fleeting)의 공개 글 안에서만 이전 글과 다음 글을 찾는다. posts는 최신순이어야 한다. */
export const findAdjacentPosts = (posts: AdjacentCandidate[], currentPath: string) => {
  const current = posts.find((post) => post.path === currentPath);
  const siblings = current ? posts.filter((post) => post.type === current.type && !post.draft) : [];
  const index = siblings.findIndex((post) => post.path === currentPath);

  if (index === -1) {
    return { previousPost: null, nextPost: null };
  }

  return { previousPost: toLink(siblings[index + 1]), nextPost: toLink(siblings[index - 1]) };
};
