import { Link } from "react-router";

import ArticleNavigator from "~/components/ArticleNavigator";
import Profile from "~/components/Profile";
import Tags from "~/components/Tags";
import Utterances from "~/components/Utterances";
import { toDisplayTitle } from "~/lib/display-title";
import { postTypeLabels, toListPath } from "~/lib/post-types";
import { findPostByPath, getAdjacentPosts } from "~/lib/posts";
import siteConfig from "~/lib/site-config";
import { toAbsoluteUrl, toOgImageUrl } from "~/lib/urls";
import Layout from "~/layout";

import type { Route } from "./+types/post";
import * as styles from "./post.styles.css";

const removeDataSuffix = (value: string) => {
  return value.replace(/\/?\.data$/, "");
};

const safeDecodeURIComponent = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

const normalizeRoutePath = (splat: string) => {
  const withoutDataSuffix = removeDataSuffix(splat);
  const decoded = safeDecodeURIComponent(withoutDataSuffix);
  const path = decoded.startsWith("/") ? decoded : `/${decoded}`;
  return path.endsWith("/") ? path : `${path}/`;
};

const toIsoDate = (value: string) => {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
};

export function loader({ params }: Route.LoaderArgs) {
  const splat = params["*"] || "";
  const path = normalizeRoutePath(splat);
  const post = findPostByPath(path);

  if (!post) {
    throw new Response("Not Found", { status: 404 });
  }

  const { previousPost, nextPost } = getAdjacentPosts(post.path);

  return {
    post,
    previousPost,
    nextPost,
  };
}

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData) {
    return [{ title: `${siteConfig.title} | 404` }];
  }

  const { post } = loaderData;
  const title = toDisplayTitle(post.title);
  const description = post.description || post.excerpt;
  const url = toAbsoluteUrl(post.path);
  const canonicalUrl = url;
  const imagePath = post.ogImage || post.thumbnail || siteConfig.thumbnail;
  const image = toOgImageUrl(imagePath);
  const twitter = siteConfig.social.twitter?.trim();
  const twitterHandle = twitter ? (twitter.startsWith("@") ? twitter : `@${twitter}`) : null;
  const publishedAt = new Date(post.date);
  const publishedAtIso = Number.isNaN(publishedAt.getTime()) ? null : publishedAt.toISOString();

  const meta = [
    { title },
    { name: "description", content: description },
    { name: "author", content: siteConfig.author },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "article" },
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

  if (publishedAtIso) {
    meta.push({ property: "article:published_time", content: publishedAtIso });
  }

  meta.push({ property: "article:author", content: siteConfig.author });

  for (const tag of post.tags) {
    meta.push({ property: "article:tag", content: tag });
  }

  if (twitterHandle) {
    meta.push({ name: "twitter:creator", content: twitterHandle });
    meta.push({ name: "twitter:site", content: twitterHandle });
  }

  return meta;
}

export default function PostRoute({ loaderData }: Route.ComponentProps) {
  const { post, previousPost, nextPost } = loaderData;
  const commentConfig = siteConfig.comment;
  const url = `${siteConfig.siteUrl}${post.path}`;
  const imagePath = post.ogImage || post.thumbnail || siteConfig.thumbnail;
  const image = `${siteConfig.siteUrl}${imagePath}`;
  const publishedAtIso = toIsoDate(post.date);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: toDisplayTitle(post.title),
    description: post.description || post.excerpt,
    url,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    image: [image],
    inLanguage: "ko-KR",
    articleSection: post.category,
    keywords: post.tags,
    author: {
      "@type": "Person",
      name: siteConfig.author,
    },
    publisher: {
      "@type": "Person",
      name: siteConfig.author,
    },
    ...(publishedAtIso
      ? {
          datePublished: publishedAtIso,
          dateModified: publishedAtIso,
        }
      : {}),
  };
  const structuredDataJson = JSON.stringify(structuredData).replaceAll("<", "\\u003c");

  return (
    <Layout title={siteConfig.title}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredDataJson }} />
      <article className={styles.article} itemScope itemType="http://schema.org/Article">
        <header className={styles.header}>
          <h1 className={styles.title} itemProp="headline">
            {toDisplayTitle(post.title)}
          </h1>
          <div className={styles.articleMetadata}>
            <time dateTime={post.date}>{post.date}</time>
            <Link className={styles.typeLink} to={toListPath(post.type)} prefetch="intent" viewTransition>
              {postTypeLabels[post.type]}
            </Link>
            <Tags tags={post.tags} />
          </div>
        </header>

        {post.tableOfContents ? (
          <>
            <nav className={styles.tocRail} aria-label="목차">
              <div className={styles.tocRailInner} dangerouslySetInnerHTML={{ __html: post.tableOfContents }} />
            </nav>
            <details className={styles.tocInline}>
              <summary>목차</summary>
              <div dangerouslySetInnerHTML={{ __html: post.tableOfContents }} />
            </details>
          </>
        ) : null}

        <section className={styles.content} dangerouslySetInnerHTML={{ __html: post.html }} itemProp="articleBody" />

        <footer className={styles.footer}>
          <Profile />
        </footer>
      </article>

      <ArticleNavigator previousArticle={previousPost} nextArticle={nextPost} />

      {commentConfig?.utterances ? (
        <section className={styles.comments} aria-label="댓글">
          <Utterances repo={commentConfig.utterances} pathname={post.path} />
        </section>
      ) : null}
    </Layout>
  );
}
