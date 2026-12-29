import { Link } from "react-router";

import ArticleList from "~/components/ArticleList";
import FleetingGrid from "~/components/FleetingGrid";
import Profile from "~/components/Profile";
import { allPostSummaries } from "~/lib/post-summaries";
import { findPostList, postLists } from "~/lib/post-types";
import siteConfig from "~/lib/site-config";
import { toAbsoluteUrl, toOgImageUrl } from "~/lib/urls";
import Layout from "~/layout";
import * as styles from "~/routes/home.styles.css";

import type { Route } from "./+types/home";

export function meta({ loaderData }: Route.MetaArgs) {
  const { path, label } = loaderData?.list ?? postLists[0];
  const title = path === "/" ? siteConfig.title : `${siteConfig.title} | ${label}`;
  const description = siteConfig.description;
  const url = toAbsoluteUrl(path);
  const canonicalUrl = url;
  const image = toOgImageUrl("/og/index.png");
  const twitter = siteConfig.social.twitter?.trim();
  const twitterHandle = twitter ? (twitter.startsWith("@") ? twitter : `@${twitter}`) : null;

  const meta = [
    { title },
    { name: "description", content: description },
    { name: "author", content: siteConfig.author },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:url", content: url },
    { property: "og:site_name", content: siteConfig.title },
    { property: "og:locale", content: "ko_KR" },
    { property: "og:image", content: image },
    { property: "og:image:secure_url", content: image },
    { property: "og:image:alt", content: title },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: image },
    { name: "twitter:url", content: url },
    { tagName: "link", rel: "canonical", href: canonicalUrl },
  ];

  if (twitterHandle) {
    meta.push({ name: "twitter:creator", content: twitterHandle });
    meta.push({ name: "twitter:site", content: twitterHandle });
  }

  return meta;
}

export function loader({ url }: Route.LoaderArgs) {
  const list = findPostList(url.pathname);

  if (!list) {
    throw new Response("Not Found", { status: 404 });
  }

  return {
    list,
    posts: allPostSummaries.filter((post) => list.types.includes(post.type)),
  };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { list, posts } = loaderData;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: siteConfig.title,
        url: siteConfig.siteUrl,
        description: siteConfig.description,
        inLanguage: "ko-KR",
      },
      {
        "@type": "Blog",
        name: siteConfig.title,
        url: siteConfig.siteUrl,
        description: siteConfig.description,
        inLanguage: "ko-KR",
        publisher: {
          "@type": "Person",
          name: siteConfig.author,
        },
      },
    ],
  };
  const structuredDataJson = JSON.stringify(structuredData).replaceAll("<", "\\u003c");

  return (
    <Layout title={siteConfig.title}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredDataJson }} />
      <Profile />
      <nav className={styles.listFilter} aria-label="글 목록">
        {postLists.map(({ path, label }) => {
          const isCurrent = path === list.path;

          return (
            <Link
              aria-current={isCurrent ? "page" : undefined}
              className={isCurrent ? styles.filterLinkCurrent : styles.filterLink}
              key={path}
              prefetch="intent"
              to={path}
            >
              {label}
            </Link>
          );
        })}
      </nav>
      {posts.length === 0 ? (
        <p className={styles.emptyMessage}>아직 {list.label} 글이 없습니다.</p>
      ) : list.path === "/fleeting/" ? (
        <FleetingGrid posts={posts} />
      ) : (
        <ArticleList posts={posts} showType={list.types.length > 1} />
      )}
    </Layout>
  );
}
