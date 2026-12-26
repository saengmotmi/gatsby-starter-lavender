import rawPosts from "~/generated/posts.json";
import { findAdjacentPosts } from "~/lib/adjacent-posts";
import type { Post } from "~/lib/post-types";

const normalizePath = (value: string) => {
  if (!value.startsWith("/")) {
    return `/${value.endsWith("/") ? value : `${value}/`}`;
  }

  return value.endsWith("/") ? value : `${value}/`;
};

const parsedPosts = (rawPosts as Post[])
  .filter((post) => !post.draft)
  .sort((firstPost, secondPost) => secondPost.date.localeCompare(firstPost.date));

export const allPosts = parsedPosts;

export const findPostByPath = (path: string) => {
  const normalizedPath = normalizePath(path);
  return parsedPosts.find((post) => post.path === normalizedPath) ?? null;
};

export const getAdjacentPosts = (currentPostPath: string) => findAdjacentPosts(parsedPosts, currentPostPath);
