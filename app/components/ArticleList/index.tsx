import { memo } from "react";

import { toDisplayTitle } from "~/lib/display-title";
import type { PostSummary } from "~/lib/post-types";
import ArticleListItem from "~/components/ArticleList/Item";

import * as styles from "./styles.css";

interface Props {
  posts: PostSummary[];
}

/** 날짜순으로 정렬된 글을 순서를 유지한 채 연도별로 묶는다. */
const groupByYear = (posts: PostSummary[]) => {
  const groups = new Map<string, PostSummary[]>();
  for (const post of posts) {
    const year = post.date.slice(0, 4);
    groups.set(year, [...(groups.get(year) ?? []), post]);
  }
  return [...groups];
};

const ArticleList = ({ posts }: Props) => {
  const eager = new Set(posts.slice(0, 2));

  return groupByYear(posts).map(([year, yearPosts]) => (
    <section className={styles.group} key={year} aria-labelledby={`year-${year}`}>
      <h2 className={styles.year} id={`year-${year}`}>
        {year}
      </h2>
      <ol className={styles.list}>
        {yearPosts.map((post) => (
          <ArticleListItem
            key={post.path}
            title={toDisplayTitle(post.title)}
            slug={post.path}
            date={post.date}
            description={post.description || post.excerpt}
            prefetch={eager.has(post) ? "viewport" : "intent"}
          />
        ))}
      </ol>
    </section>
  ));
};

export default memo(ArticleList);
