import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

import React from "react";
import { ImageResponse } from "@vercel/og";
import subsetFont from "subset-font";
import sharp from "sharp";
import matter from "gray-matter";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeKatex from "rehype-katex";
import rehypePrism from "rehype-prism-plus";
import rehypeRaw from "rehype-raw";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkRehype from "remark-rehype";
import { visit } from "unist-util-visit";

import { toDisplayTitle } from "../app/lib/display-title.ts";
import { isTypeTag, parsePostType, postLists, postTypeLabels } from "../app/lib/post-types.ts";
import { isHtml, stripMarkdown } from "./strip-markdown.mjs";

const ROOT = process.cwd();
const BLOG_DIR = path.join(ROOT, "content", "blog");
const GENERATED_DIR = path.join(ROOT, "app", "generated");
const PUBLIC_DIR = path.join(ROOT, "public");
const PUBLIC_BLOG_ASSET_DIR = path.join(PUBLIC_DIR, "content", "blog");
const STATIC_DIR = path.join(ROOT, "static");
const SITE_CONFIG_PATH = path.join(ROOT, "site.config.json");

const OG_IMAGE_WIDTH = 1200;
const OG_IMAGE_HEIGHT = 630;
const OG_IMAGE_DIR = path.join(PUBLIC_DIR, "og");
const OG_AVATAR_PATH = path.join(ROOT, "app", "images", "profile-pic.jpeg");
const OG_FONT_DIR = path.join(ROOT, "app", "fonts", "Pretendard", "woff");
const OG_FONT_FAMILY = "Pretendard";
// app/styles/theme.css.ts의 밝은 테마와 같은 값. 바꾸면 site.config.json의 ogImageVersion도 올린다.
const OG_COLORS = { background: "#fff", text: "#111", accent: "#a8431c" };
const RUNTIME_FONT_SOURCE_DIR = path.join(ROOT, "app", "fonts", "Pretendard", "source");
const RUNTIME_FONT_SUBSET_DIR = path.join(ROOT, "app", "fonts", "Pretendard", "woff2-subset");
const RUNTIME_FONT_SUBSETS = [
  { source: "Pretendard-Regular.woff2", output: "Pretendard-Regular.subset.woff2" },
  { source: "Pretendard-Bold.woff2", output: "Pretendard-Bold.subset.woff2" },
  { source: "Pretendard-Black.woff2", output: "Pretendard-Black.subset.woff2" },
];
const FONT_TEXT_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".css", ".json"]);
const FONT_TEXT_IGNORED_DIRS = new Set(["fonts", "generated", "images"]);
const COMMON_FONT_TEXT = [
  Array.from({ length: 95 }, (_, index) => String.fromCharCode(32 + index)).join(""),
  "•→←©·–—“”‘’…()[]{}<>/\\|_-+=*&^%$#@!~`'\",.:;?",
].join("\n");
const IMAGE_PLACEHOLDER_WIDTH = 24;
const IMAGE_PLACEHOLDER_QUALITY = 35;
const IMAGE_PLACEHOLDER_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"]);
const WEBP_SOURCE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png"]);
// 압축 방식을 바꾸면 폴더 이름의 버전을 올려 예전 결과를 쓰지 않게 한다
const WEBP_CACHE_DIR = path.join(ROOT, ".cache", "webp-v2");
// 슬라이더는 그림을 높이 40rem까지만 보여 주므로, 고해상도 화면에 맞춘 두 배까지만 내보낸다
const SLIDER_IMAGE_MAX_HEIGHT = 1280;

let ogFontsPromise;
const imagePlaceholderCache = new Map();

async function getOgFonts() {
  if (ogFontsPromise) {
    return ogFontsPromise;
  }

  ogFontsPromise = (async () => {
    // @vercel/og uses Satori + Resvg (WASM), so it doesn't depend on system fonts.
    const semiBoldPath = path.join(OG_FONT_DIR, "Pretendard-SemiBold.woff");
    const extraBoldPath = path.join(OG_FONT_DIR, "Pretendard-ExtraBold.woff");

    const [semiBold, extraBold] = await Promise.all([fs.readFile(semiBoldPath), fs.readFile(extraBoldPath)]);

    return [
      { name: OG_FONT_FAMILY, data: semiBold, weight: 600, style: "normal" },
      { name: OG_FONT_FAMILY, data: extraBold, weight: 800, style: "normal" },
    ];
  })();

  return ogFontsPromise;
}

function toPosixPath(value) {
  return value.split(path.sep).join("/");
}

function isExternalLink(url) {
  return /^(?:[a-z][a-z0-9+.-]*:|\/|#)/i.test(url);
}

function getNodeText(node) {
  if (!node) {
    return "";
  }

  if (node.type === "text" && typeof node.value === "string") {
    return node.value;
  }

  if (Array.isArray(node.children)) {
    return node.children.map((child) => getNodeText(child)).join("");
  }

  return "";
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatOgSubtitle({ date, type, tags }) {
  const tagList = Array.isArray(tags) ? tags.map(String).filter(Boolean) : [];
  const trimmed = tagList.slice(0, 6);
  const suffix = tagList.length > 6 ? ` +${tagList.length - 6}` : "";
  const tagText = trimmed.length ? `${trimmed.join(" · ")}${suffix}` : "";
  return [date, postTypeLabels[type], tagText].filter(Boolean).join(" · ");
}

function buildOgElement({ siteTitle, title, subtitle, avatarDataUri }) {
  const h = React.createElement;

  return h(
    "div",
    {
      style: {
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        boxSizing: "border-box",
        padding: "56px 80px 72px",
        borderTop: `14px solid ${OG_COLORS.accent}`,
        backgroundColor: OG_COLORS.background,
        color: OG_COLORS.text,
        fontFamily: OG_FONT_FAMILY,
      },
    },
    h(
      "div",
      { style: { display: "flex", alignItems: "center", justifyContent: "space-between", height: "88px" } },
      // 홈 이미지는 제목이 곧 블로그 이름이라 되풀이하지 않는다
      h("div", { style: { fontSize: "32px", fontWeight: 600 } }, siteTitle === title ? "" : siteTitle),
      avatarDataUri
        ? h("img", { src: avatarDataUri, width: 88, height: 88, style: { borderRadius: "44px", objectFit: "cover" } })
        : null
    ),
    h(
      "div",
      { style: { display: "flex", flexDirection: "column" } },
      // Satori의 keep-all은 "Overlay를", "일하다가"를 중간에서 끊는다. 단어마다 상자를 나눠 띄어쓰기에서만 줄을 바꾼다.
      h(
        "div",
        {
          style: {
            display: "flex",
            flexWrap: "wrap",
            columnGap: "18px",
            maxHeight: "374px",
            overflow: "hidden",
            fontSize: "72px",
            fontWeight: 800,
            letterSpacing: "-0.02em",
            lineHeight: 1.3,
          },
        },
        ...title.split(/\s+/).map((word, index) => h("div", { key: index }, word))
      ),
      h("div", { style: { marginTop: "28px", color: OG_COLORS.accent, fontSize: "30px", fontWeight: 600 } }, subtitle)
    )
  );
}

async function writeOgPng({ element, outputPath, fonts }) {
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  validateSatoriDisplay(element);
  const response = new ImageResponse(element, {
    width: OG_IMAGE_WIDTH,
    height: OG_IMAGE_HEIGHT,
    fonts,
  });
  const png = Buffer.from(await response.arrayBuffer());
  await fs.writeFile(outputPath, png);
}

function validateSatoriDisplay(element) {
  const allowed = new Set(["flex", "contents", "none"]);

  function walk(node, pointer) {
    if (node == null || node === false) {
      return;
    }

    if (Array.isArray(node)) {
      node.forEach((child, index) => walk(child, `${pointer}[${index}]`));
      return;
    }

    if (typeof node !== "object") {
      return;
    }

    const type = node.type;
    const props = node.props || {};
    const children = props.children;

    const childList = Array.isArray(children) ? children : children == null || children === false ? [] : [children];
    const effectiveChildCount = childList.filter((child) => child != null && child !== false).length;

    if (type === "div" && effectiveChildCount > 1) {
      const display = props.style && typeof props.style === "object" ? props.style.display : undefined;
      if (!allowed.has(display)) {
        throw new Error(`Satori requires explicit display on <div> with multiple children: ${pointer} (display=${display})`);
      }
    }

    childList.forEach((child, index) => walk(child, `${pointer}/${String(type)}[${index}]`));
  }

  walk(element, "root");
}

async function generateOgImages({ siteConfig, posts }) {
  await fs.mkdir(OG_IMAGE_DIR, { recursive: true });

  const fonts = await getOgFonts();

  let avatarDataUri = null;
  try {
    const avatar = await fs.readFile(OG_AVATAR_PATH);
    avatarDataUri = `data:image/jpeg;base64,${avatar.toString("base64")}`;
  } catch {
    // Optional
  }

  const siteOgElement = buildOgElement({
    siteTitle: siteConfig.title,
    title: siteConfig.title,
    subtitle: siteConfig.description,
    avatarDataUri,
  });
  await writeOgPng({ element: siteOgElement, outputPath: path.join(OG_IMAGE_DIR, "index.png"), fonts });

  for (const post of posts) {
    if (post.draft) {
      continue;
    }

    const ogImagePath = typeof post.ogImage === "string" ? post.ogImage : "";
    if (!ogImagePath.startsWith("/og/") || !ogImagePath.endsWith(".png")) {
      continue;
    }

    const outputPath = path.join(PUBLIC_DIR, ogImagePath.replace(/^\/+/, ""));

    const element = buildOgElement({
      siteTitle: siteConfig.title,
      title: toDisplayTitle(post.title),
      subtitle: formatOgSubtitle(post),
      avatarDataUri,
    });

    await writeOgPng({ element, outputPath, fonts });
  }
}

function collectHeadings(headings) {
  return () => (tree) => {
    visit(tree, "element", (node) => {
      if (!node.properties) {
        return;
      }

      if (!/^h[1-6]$/.test(node.tagName)) {
        return;
      }

      const id = typeof node.properties.id === "string" ? node.properties.id : "";
      const text = getNodeText(node).trim();

      if (!id || !text) {
        return;
      }

      headings.push({
        id,
        text,
        depth: Number(node.tagName.slice(1)),
      });
    });
  };
}

function buildTableOfContents(headings) {
  if (headings.length === 0) {
    return "";
  }

  const tocItems = headings
    .filter((heading) => heading.depth <= 4)
    .map(
      (heading) =>
        `<li class="toc-depth-${heading.depth}"><a href="#${escapeHtml(heading.id)}">${escapeHtml(heading.text)}</a></li>`
    )
    .join("");

  return tocItems ? `<ul>${tocItems}</ul>` : "";
}

function normalizeDate(value) {
  const fallback = new Date().toISOString().slice(0, 10);
  if (value === undefined || value === null || value === "") {
    return fallback;
  }

  const parsed = new Date(String(value));
  if (Number.isNaN(parsed.getTime())) {
    return String(value);
  }

  return parsed.toISOString().slice(0, 10);
}

function normalizeTags(value) {
  if (Array.isArray(value)) {
    return value.map(String).map((tag) => tag.trim()).filter(Boolean);
  }

  if (typeof value === "string") {
    return value
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
  }

  return [];
}

function readPostType(value, relativePath) {
  try {
    return parsePostType(value);
  } catch (error) {
    throw new Error(`${relativePath}: ${error.message}`);
  }
}

function resolveLocalBlogImage(relativeDir, src) {
  if (src.startsWith("/content/blog/")) {
    const resolved = path.posix.normalize(src.replace(/^\/content\/blog\//, ""));
    return {
      filePath: path.join(BLOG_DIR, ...resolved.split("/")),
      publicSrc: `/content/blog/${resolved}`,
    };
  }

  if (isExternalLink(src)) {
    return null;
  }

  const resolved = path.posix.normalize(path.posix.join(relativeDir, src));
  return {
    filePath: path.join(BLOG_DIR, ...resolved.split("/")),
    publicSrc: `/content/blog/${resolved}`,
  };
}

function getClassNameList(value) {
  if (Array.isArray(value)) {
    return value.map(String).filter(Boolean);
  }

  if (typeof value === "string") {
    return value.split(/\s+/).filter(Boolean);
  }

  return [];
}

function appendStyleDeclaration(value, declaration) {
  const style = typeof value === "string" ? value.trim() : "";
  return style ? `${style.replace(/;?$/, ";")} ${declaration}` : declaration;
}

/** 둥근 모서리나 그림자만 투명한 스크린샷은 빼고, 배경이 뚫린 그림만 고른다. */
async function isMostlyTransparent(filePath) {
  const { channels, isOpaque } = await sharp(filePath, { animated: false }).stats();
  return !isOpaque && channels.at(-1).mean < 230;
}

async function getImagePlaceholder(filePath) {
  const extension = path.extname(filePath).toLowerCase();
  if (!IMAGE_PLACEHOLDER_EXTENSIONS.has(extension)) {
    return null;
  }

  if (imagePlaceholderCache.has(filePath)) {
    return imagePlaceholderCache.get(filePath);
  }

  const placeholderPromise = (async () => {
    try {
      const metadata = await sharp(filePath, { animated: false }).rotate().metadata();
      if (!metadata.width || !metadata.height) {
        return null;
      }

      const placeholder = await sharp(filePath, { animated: false })
        .rotate()
        .resize({ width: IMAGE_PLACEHOLDER_WIDTH, withoutEnlargement: true })
        .blur()
        .webp({ quality: IMAGE_PLACEHOLDER_QUALITY })
        .toBuffer();

      return {
        width: metadata.width,
        height: metadata.height,
        dataUri: `data:image/webp;base64,${placeholder.toString("base64")}`,
        transparent: await isMostlyTransparent(filePath),
      };
    } catch {
      return null;
    }
  })();

  imagePlaceholderCache.set(filePath, placeholderPromise);
  return placeholderPromise;
}

/** 화면 캡처는 옆 픽셀과 색이 같은 곳이 많고, 사진과 그림은 거의 없다. */
async function isPhotographic(source) {
  const { data, info } = await sharp(source)
    .flatten({ background: "#fff" })
    .resize({ width: 800, withoutEnlargement: true })
    .toColourspace("srgb")
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  let flat = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 1; x < width; x++) {
      const at = (y * width + x) * channels;
      let difference = 0;
      for (let channel = 0; channel < channels; channel++) {
        difference += Math.abs(data[at + channel] - data[at + channel - channels]);
      }
      if (difference <= 3) flat++;
    }
  }
  return flat / (height * (width - 1)) < 0.2;
}

/**
 * 사진은 WebP 품질 85~90으로, 글자가 있는 캡처는 글자가 뭉개지지 않게 거의 무손실로 줄인다.
 * 캡처는 거의 무손실이어도 작고 사진은 두 배 넘게 커지므로, 크기 차이로 둘을 가린다.
 * 결이 거친 그림은 크기 차이가 작아 캡처로 잘못 보이므로 픽셀을 먼저 확인한다.
 */
async function encodeWebp(original, extension, maxHeight) {
  const source = maxHeight
    ? await sharp(original).rotate().resize({ height: maxHeight, withoutEnlargement: true }).png().toBuffer()
    : original;
  if (extension === ".png" && (await isPhotographic(source))) {
    return sharp(source).webp({ quality: 85, smartSubsample: true }).toBuffer();
  }

  const lossy = await sharp(source).rotate().webp({ quality: 90, smartSubsample: true }).toBuffer();
  if (extension !== ".png") {
    return lossy;
  }

  const nearLossless = await sharp(source).webp({ nearLossless: true, quality: 60 }).toBuffer();
  return nearLossless.length > lossy.length * 2 ? lossy : nearLossless;
}

/** 원본 옆에 WebP를 만들고 그 주소를 돌려준다. 10% 넘게 줄지 않으면 원본을 그대로 쓴다. */
async function publishWebp({ filePath, publicSrc }, maxHeight) {
  const extension = path.extname(filePath).toLowerCase();
  if (!WEBP_SOURCE_EXTENSIONS.has(extension)) {
    return publicSrc;
  }

  const source = await fs.readFile(filePath);
  const hash = createHash("sha256").update(source).digest("hex");
  const cachePath = path.join(WEBP_CACHE_DIR, `${hash}${maxHeight ? `-h${maxHeight}` : ""}.webp`);
  let webp = await fs.readFile(cachePath).catch(() => null);
  if (!webp) {
    webp = await encodeWebp(source, extension, maxHeight);
    await fs.mkdir(WEBP_CACHE_DIR, { recursive: true });
    await fs.writeFile(cachePath, webp);
  }

  if (webp.length > source.length * 0.9) {
    return publicSrc;
  }

  const outputPath = path.join(PUBLIC_DIR, ...publicSrc.split("/").filter(Boolean));
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(`${outputPath}.webp`, webp);
  return `${publicSrc}.webp`;
}

function withBlurImageWrapper(imageNode, { width, height, dataUri, transparent }) {
  imageNode.properties = {
    ...imageNode.properties,
    className: [...getClassNameList(imageNode.properties.className), "blur-image"],
    decoding: imageNode.properties.decoding || "async",
    height,
    loading: imageNode.properties.loading || "lazy",
    width,
  };

  // 투명한 그림 뒤로 흐린 임시 그림이 비치거나, 다크 모드에서 어두운 글자가 묻히지 않게 흰 바탕을 깐다
  const backdrop = transparent ? "--blur-placeholder: none; background-color: #fff;" : `--blur-placeholder: url("${dataUri}");`;

  return {
    type: "element",
    tagName: "span",
    properties: {
      className: ["blur-image-wrapper"],
      style: `${backdrop} aspect-ratio: ${width} / ${height}; max-width: ${width}px;`,
    },
    children: [imageNode],
  };
}

/** <Tidy First> 같은 책 제목이 HTML 태그로 읽혀 화면에서 사라지지 않게 글자로 바꾼다. */
function keepUnknownTagsAsText() {
  return (tree) => {
    visit(tree, "html", (node) => {
      if (!isHtml(node.value.trim())) {
        node.type = "text";
      }
    });
  };
}

/** 글 제목이 이미 h1이므로, 본문이 #으로 시작하는 글은 제목을 모두 한 단계씩 내린다. */
function keepSingleH1() {
  return (tree) => {
    const headings = [];
    visit(tree, "heading", (node) => {
      headings.push(node);
    });

    if (headings.some((node) => node.depth === 1)) {
      for (const node of headings) {
        node.depth = Math.min(node.depth + 1, 6);
      }
    }
  };
}

/** `실행 컨텍스트`처럼 용어를 감싼 코드는 코드 글꼴로 쓰면 띄어쓰기가 벌어지므로 본문 글꼴로 보이게 표시한다. */
function markKoreanTerms() {
  return (tree) => {
    visit(tree, "element", (node, _index, parent) => {
      if (node.tagName === "code" && parent?.tagName !== "pre" && /[가-힣]/.test(getNodeText(node))) {
        node.properties.className = [...getClassNameList(node.properties.className), "korean-term"];
      }
    });
  };
}

function rewriteRelativeUrls(relativeDir) {
  return () => async (tree) => {
    const imageTasks = [];

    visit(tree, "element", (node, index, parent) => {
      if (!node.properties) {
        return;
      }

      if (node.tagName === "img" && typeof node.properties.src === "string") {
        node.properties.decoding = node.properties.decoding || "async";
        node.properties.loading = node.properties.loading || "lazy";

        const localImage = resolveLocalBlogImage(relativeDir, node.properties.src);
        if (localImage) {
          node.properties.src = localImage.publicSrc;
          imageTasks.push(
            (async () => {
              const placeholder = await getImagePlaceholder(localImage.filePath);
              if (!placeholder || !parent || typeof index !== "number") {
                return;
              }

              const inSlider = parent.type === "element" && parent.tagName === "figure";
              node.properties.src = await publishWebp(localImage, inSlider ? SLIDER_IMAGE_MAX_HEIGHT : undefined);

              if (inSlider) {
                parent.properties = {
                  ...parent.properties,
                  style: appendStyleDeclaration(
                    parent.properties?.style,
                    `--image-slider-aspect-ratio: ${placeholder.width} / ${placeholder.height};`
                  ),
                };
              }

              parent.children[index] = withBlurImageWrapper(node, placeholder);
            })()
          );
        }
      }

      if (node.tagName === "a" && typeof node.properties.href === "string") {
        const href = node.properties.href;
        if (!isExternalLink(href)) {
          const resolved = path.posix.normalize(path.posix.join(relativeDir, href));
          if (href.toLowerCase().endsWith(".md")) {
            const markdownPath = resolved.replace(/\.md$/i, "");
            const segments = markdownPath.split("/").filter(Boolean);
            if (segments[segments.length - 1] === "index") {
              segments.pop();
            }
            node.properties.href = `/${segments.join("/")}/`;
          } else {
            node.properties.href = `/content/blog/${resolved}`;
          }
        }
      }
    });

    await Promise.all(imageTasks);
  };
}

async function walkMarkdownFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      files.push(...(await walkMarkdownFiles(fullPath)));
      continue;
    }

    if (entry.isFile() && fullPath.toLowerCase().endsWith(".md")) {
      files.push(fullPath);
    }
  }

  return files;
}

async function copyDir(src, dest, shouldCopyFile = () => true) {
  const entries = await fs.readdir(src, { withFileTypes: true });
  await fs.mkdir(dest, { recursive: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      await copyDir(srcPath, destPath, shouldCopyFile);
      continue;
    }

    if (entry.isFile() && shouldCopyFile(srcPath)) {
      await fs.mkdir(path.dirname(destPath), { recursive: true });
      await fs.copyFile(srcPath, destPath);
    }
  }
}

async function walkFontTextFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (FONT_TEXT_IGNORED_DIRS.has(entry.name)) {
      continue;
    }

    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      files.push(...(await walkFontTextFiles(fullPath)));
      continue;
    }

    if (entry.isFile() && FONT_TEXT_EXTENSIONS.has(path.extname(entry.name))) {
      files.push(fullPath);
    }
  }

  return files;
}

async function buildRuntimeFontSubsetText({ markdownTexts, siteConfig }) {
  const appTextFiles = await walkFontTextFiles(path.join(ROOT, "app"));
  const appTexts = await Promise.all(appTextFiles.map((filePath) => fs.readFile(filePath, "utf8")));
  const rawText = [COMMON_FONT_TEXT, JSON.stringify(siteConfig), ...markdownTexts, ...appTexts].join("\n");
  return Array.from(new Set(Array.from(rawText))).join("");
}

async function generateRuntimeFontSubsets(subsetText) {
  await fs.mkdir(RUNTIME_FONT_SUBSET_DIR, { recursive: true });

  await Promise.all(
    RUNTIME_FONT_SUBSETS.map(async ({ source, output }) => {
      const sourceBuffer = await fs.readFile(path.join(RUNTIME_FONT_SOURCE_DIR, source));
      const subsetBuffer = await subsetFont(sourceBuffer, subsetText, {
        targetFormat: "woff2",
      });
      await fs.writeFile(path.join(RUNTIME_FONT_SUBSET_DIR, output), subsetBuffer);
    })
  );
}

function buildRssXml(siteConfig, posts, channelOverrides = {}) {
  const escapeXml = (value) =>
    escapeHtml(value).replaceAll("&#39;", "&apos;");

  const items = posts
    .map((post) => {
      return [
        "<item>",
        `<title>${escapeXml(toDisplayTitle(post.title))}</title>`,
        `<link>${escapeXml(toAbsoluteSiteUrl(siteConfig.siteUrl, post.path))}</link>`,
        // guid가 바뀌면 구독기가 옛 글을 새 글로 다시 알리므로 예전 표기를 유지한다
        `<guid>${escapeXml(`${siteConfig.siteUrl}${post.path}`)}</guid>`,
        `<pubDate>${new Date(post.date).toUTCString()}</pubDate>`,
        `<description>${escapeXml(post.description || post.excerpt)}</description>`,
        `</item>`,
      ].join("");
    })
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    "<channel>",
    `<title>${escapeXml(channelOverrides.title || siteConfig.title)}</title>`,
    `<link>${escapeXml(siteConfig.siteUrl)}</link>`,
    `<description>${escapeXml(channelOverrides.description || siteConfig.description)}</description>`,
    items,
    "</channel>",
    "</rss>",
  ].join("\n");
}

function normalizeSiteUrl(siteUrl) {
  const normalized = String(siteUrl || "").trim();
  if (!normalized) {
    return "";
  }

  return normalized.replace(/\/+$/, "");
}

function toAbsoluteSiteUrl(siteUrl, pathname) {
  const base = normalizeSiteUrl(siteUrl);
  const normalizedPath = pathname === "/" ? "/" : `/${String(pathname).replace(/^\/+|\/+$/g, "")}/`;
  // 사이트맵 표준은 한글과 공백을 퍼센트 인코딩한 주소를 요구한다
  return encodeURI(`${base}${normalizedPath}`);
}

function toIsoDateString(value) {
  const parsed = new Date(String(value));
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed.toISOString().slice(0, 10);
}

function buildSitemapXml(siteConfig, posts) {
  const escapeXml = (value) =>
    escapeHtml(value).replaceAll("&#39;", "&apos;");

  const publishedPosts = posts.filter((post) => !post.draft);
  // publishedPosts는 최신순이므로 처음 찾은 글이 그 목록의 마지막 변경일이다
  const listEntries = postLists.map(({ path: listPath, types }) => {
    const latest = publishedPosts.find((post) => types.includes(post.type));
    return { path: listPath, lastmod: latest ? toIsoDateString(latest.date) : null };
  });
  const entries = [
    ...listEntries,
    ...publishedPosts.map((post) => ({
      path: post.path,
      lastmod: toIsoDateString(post.date),
    })),
  ];

  const urls = entries
    .map((entry) => {
      const loc = toAbsoluteSiteUrl(siteConfig.siteUrl, entry.path);
      const lastmod = entry.lastmod ? `<lastmod>${entry.lastmod}</lastmod>` : "";
      return `<url><loc>${escapeXml(loc)}</loc>${lastmod}</url>`;
    })
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urls,
    "</urlset>",
  ].join("\n");
}

function buildRobotsTxt(siteConfig) {
  const sitemapUrl = `${normalizeSiteUrl(siteConfig.siteUrl)}/sitemap.xml`;
  return ["User-agent: *", "Allow: /", "", `Sitemap: ${sitemapUrl}`].join("\n");
}

async function main() {
  const markdownFiles = await walkMarkdownFiles(BLOG_DIR);

  const posts = [];
  const markdownTexts = [];

  for (const markdownPath of markdownFiles) {
    const raw = await fs.readFile(markdownPath, "utf8");
    markdownTexts.push(raw);
    const { data, content } = matter(raw);

    const relativePath = toPosixPath(path.relative(BLOG_DIR, markdownPath));
    const withoutExt = relativePath.replace(/\.md$/i, "");
    const segments = withoutExt.split("/").filter(Boolean);
    if (segments[segments.length - 1] === "index") {
      segments.pop();
    }
    const [category, ...restParts] = segments;
    const slug = restParts.join("/");
    const normalizedPath = segments.join("/");
    const postPath = `/${normalizedPath}/`;
    const headingRecords = [];

    const html = String(
      await remark()
        .use(remarkGfm)
        .use(remarkMath)
        .use(keepUnknownTagsAsText)
        .use(keepSingleH1)
        .use(remarkRehype, { allowDangerousHtml: true })
        .use(rehypeRaw)
        .use(rehypeSlug)
        .use(collectHeadings(headingRecords))
        .use(rewriteRelativeUrls(path.posix.dirname(relativePath)))
        .use(rehypeAutolinkHeadings, {
          behavior: "append",
          // 같은 주소가 목차에 있으므로 화면 낭독기와 Tab 이동에서는 뺀다
          properties: { className: ["heading-anchor"], ariaHidden: "true", tabIndex: -1 },
        })
        .use(rehypeKatex)
        .use(rehypePrism, { ignoreMissing: true })
        .use(markKoreanTerms)
        .use(rehypeStringify)
        .process(content)
    );
    const tableOfContents = buildTableOfContents(headingRecords);

    const excerpt = stripMarkdown(content).slice(0, 220);

    posts.push({
      id: normalizedPath,
      path: postPath,
      type: readPostType(data.type, relativePath),
      category,
      slug,
      title: String(data.title || normalizedPath),
      description: String(data.description || ""),
      excerpt,
      date: normalizeDate(data.date),
      tags: normalizeTags(data.tags).filter((tag) => !isTypeTag(tag)),
      ogImage: `/og/${normalizedPath}.png`,
      thumbnail: String(data.thumbnail || "/thumbnails/hello-world.jpg"),
      // private은 다 쓴 비공개 글, draft는 쓰는 중인 글이다. 사이트에서는 똑같이 빠진다.
      draft: Boolean(data.draft || data.private),
      html,
      tableOfContents,
    });
  }

  posts.sort((a, b) => b.date.localeCompare(a.date));
  const postSummaries = posts.map(({ html, tableOfContents, ...summary }) => summary);

  await fs.mkdir(GENERATED_DIR, { recursive: true });
  await fs.writeFile(path.join(GENERATED_DIR, "posts.json"), `${JSON.stringify(posts, null, 2)}\n`, "utf8");
  await fs.writeFile(
    path.join(GENERATED_DIR, "post-summaries.json"),
    `${JSON.stringify(postSummaries, null, 2)}\n`,
    "utf8"
  );

  await copyDir(STATIC_DIR, PUBLIC_DIR);
  await copyDir(BLOG_DIR, PUBLIC_BLOG_ASSET_DIR, (filePath) => !filePath.toLowerCase().endsWith(".md"));

  const siteConfigRaw = await fs.readFile(SITE_CONFIG_PATH, "utf8");
  const siteConfig = JSON.parse(siteConfigRaw);
  await generateRuntimeFontSubsets(await buildRuntimeFontSubsetText({ markdownTexts, siteConfig }));
  await generateOgImages({ siteConfig, posts });
  const publishedPosts = posts.filter((post) => !post.draft);
  const rss = buildRssXml(siteConfig, publishedPosts);
  const fleetingRss = buildRssXml(
    siteConfig,
    publishedPosts.filter((post) => post.type === "fleeting"),
    {
      title: `${siteConfig.title} - Fleeting`,
      description: "짧은 메모(Fleeting) 전용 피드",
    }
  );
  await fs.writeFile(path.join(PUBLIC_DIR, "rss.xml"), `${rss}\n`, "utf8");
  await fs.writeFile(path.join(PUBLIC_DIR, "rss-fleeting.xml"), `${fleetingRss}\n`, "utf8");
  const sitemap = buildSitemapXml(siteConfig, posts);
  await fs.writeFile(path.join(PUBLIC_DIR, "sitemap.xml"), `${sitemap}\n`, "utf8");
  const robots = buildRobotsTxt(siteConfig);
  await fs.writeFile(path.join(PUBLIC_DIR, "robots.txt"), `${robots}\n`, "utf8");

  console.log(`generated ${posts.length} posts`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
