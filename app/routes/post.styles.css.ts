import { globalStyle, style } from "@vanilla-extract/css";

import { monospace } from "~/styles/global.css";
import { vars } from "~/styles/theme.css";

const wide = "screen and (min-width: 48em)";
const narrow = "screen and (max-width: 47.99em)";
const withRail = "screen and (min-width: 75em)";

export const article = style({
  position: "relative",
});

export const header = style({
  marginTop: "2rem",
  marginBottom: "2.5rem",
  "@media": {
    [wide]: { marginTop: "3rem", marginBottom: "3rem" },
  },
});

export const title = style({
  fontSize: "1.75rem",
  lineHeight: 1.35,
  letterSpacing: "-0.025em",
  "@media": {
    [wide]: { fontSize: "2.125rem" },
  },
});

export const articleMetadata = style({
  display: "flex",
  flexWrap: "wrap",
  columnGap: "0.75rem",
  marginTop: "0.875rem",
  color: vars.colors.textMuted,
  fontSize: "0.9375rem",
  fontVariantNumeric: "tabular-nums",
});

export const typeLink = style({
  color: vars.colors.accent,
});

/* 목차: 넓은 화면에서는 본문 옆에 고정하고, 좁은 화면에서는 접어 둔다. */
export const tocInline = style({
  marginBottom: "2.5rem",
  borderTop: `1px solid ${vars.colors.hairline}`,
  borderBottom: `1px solid ${vars.colors.hairline}`,
  fontSize: "0.9375rem",
  "@media": {
    [withRail]: { display: "none" },
  },
});

globalStyle(`${tocInline} > summary`, {
  padding: "0.75rem 0",
  color: vars.colors.textMuted,
  cursor: "pointer",
});

globalStyle(`${tocInline} > div`, {
  paddingBottom: "0.75rem",
});

export const tocRail = style({
  display: "none",
  "@media": {
    [withRail]: {
      display: "block",
      position: "absolute",
      top: 0,
      bottom: 0,
      left: `calc(100% + ${vars.sizes.mediaBleed} + 2rem)`,
      width: "min(14rem, calc(50vw - 25.5rem))",
      fontSize: "0.8125rem",
    },
  },
});

export const tocRailInner = style({
  position: "sticky",
  top: "4rem",
  maxHeight: "calc(100vh - 8rem)",
  overflowY: "auto",
  scrollbarWidth: "none",
});

globalStyle(`${tocInline} ul, ${tocRail} ul`, {
  listStyle: "none",
});

globalStyle(`${tocInline} li a, ${tocRail} li a`, {
  display: "block",
  padding: "0.3125rem 0",
  color: vars.colors.textMuted,
  lineHeight: 1.5,
  wordBreak: "keep-all",
});

globalStyle(`${tocInline} li a:hover, ${tocRail} li a:hover`, {
  color: vars.colors.accent,
});

globalStyle(`${tocInline} .toc-depth-3, ${tocRail} .toc-depth-3`, {
  paddingLeft: "0.875rem",
});

globalStyle(`${tocInline} .toc-depth-4, ${tocRail} .toc-depth-4`, {
  paddingLeft: "1.75rem",
});

export const content = style({
  fontSize: "1.0625rem",
  lineHeight: 1.8,
  // 어절 단위(keep-all)로 끊으면 줄 끝 빈칸이 두 배 넘게 늘어 오른쪽이 들쭉날쭉해진다
  wordBreak: "normal",
  "@media": {
    // 한 줄이 짧은 모바일에서는 같은 행간도 더 넓어 보인다. 네이버 블로그 화면에서 측정한 값에 맞춘다
    [narrow]: { lineHeight: 1.7 },
  },
});

// 칸이 좁은 표와 가운데로 맞춘 이미지 설명은 단어가 갈라지지 않게 한다
globalStyle(`${content} table, ${content} figcaption`, {
  wordBreak: "keep-all",
});

/* 세로 리듬: 블록 사이는 1.5em, 소제목은 앞 문단보다 뒤 문단에 붙인다. */
globalStyle(`${content} > * + *`, {
  marginTop: "1.5em",
  "@media": {
    // 문단 사이를 빈 줄 하나와 같게 한다
    [narrow]: { marginTop: "1.7em" },
  },
});

// 옛 글이 간격을 벌리려고 넣은 줄바꿈. 이제 블록 사이 여백이 그 일을 하므로 한 줄을 더 띄우지 않는다
globalStyle(`${content} > br`, {
  display: "none",
});

globalStyle(`${content} blockquote > * + *, ${content} li > * + p`, {
  marginTop: "1em",
});

globalStyle(`${content} h1`, { fontSize: "1.625rem" });
globalStyle(`${content} h2`, { fontSize: "1.5rem" });
globalStyle(`${content} h3`, { fontSize: "1.25rem" });
globalStyle(`${content} h4, ${content} h5, ${content} h6`, { fontSize: "1.0625rem" });

globalStyle(`${content} > * + h1, ${content} > * + h2`, {
  marginTop: "3.5rem",
});

globalStyle(`${content} > * + h3`, {
  marginTop: "2.75rem",
});

globalStyle(`${content} > * + h4, ${content} > * + h5, ${content} > * + h6`, {
  marginTop: "2.25rem",
});

globalStyle(`${content} > :is(h1, h2) + *, ${content} > :is(h1, h2) + br + *`, {
  marginTop: "1.125rem",
});

globalStyle(`${content} > h3 + *, ${content} > h4 + *, ${content} > h5 + *, ${content} > h6 + *`, {
  marginTop: "0.75rem",
});

globalStyle(`${content} :is(h1, h2, h3, h4, h5, h6)`, {
  scrollMarginTop: "1.5rem",
});

globalStyle(`${content} ul, ${content} ol`, {
  paddingLeft: "1.375rem",
});

globalStyle(`${content} li + li, ${content} li > ul, ${content} li > ol`, {
  marginTop: "0.5em",
});

globalStyle(`${content} li::marker`, {
  color: vars.colors.textMuted,
});

globalStyle(`${content} blockquote`, {
  paddingLeft: "1.25rem",
  borderLeft: `2px solid ${vars.colors.quoteLine}`,
  // 본문보다 한 톤만 연하게. 긴 인용도 읽어야 하므로 본문 명암비 기준(7:1)은 지킨다
  color: vars.colors.textQuote,
});

globalStyle(`${content} a`, {
  color: vars.colors.accent,
  textDecoration: "underline",
  textDecorationThickness: "1px",
  textUnderlineOffset: "0.25em",
});

globalStyle(`${content} a:hover`, {
  textDecorationThickness: "2px",
});

globalStyle(`${content} .heading-anchor`, {
  marginLeft: "0.375rem",
  color: vars.colors.textMuted,
  textDecoration: "none",
  opacity: 0,
});

globalStyle(`${content} :is(h1, h2, h3, h4, h5, h6):hover .heading-anchor`, {
  opacity: 1,
});

globalStyle(`${content} .heading-anchor .icon-link::before`, {
  content: "#",
  fontWeight: 400,
});

globalStyle(`${content} :not(pre) > code`, {
  padding: "0.15em 0.35em",
  borderRadius: "0.25rem",
  backgroundColor: vars.colors.surface,
  fontFamily: monospace,
  fontSize: "0.875em",
  fontVariantLigatures: "none",
  overflowWrap: "anywhere",
  // 줄이 바뀌어도 양쪽 끝의 여백과 모서리를 유지한다
  boxDecorationBreak: "clone",
  WebkitBoxDecorationBreak: "clone",
});

globalStyle(`${content} :not(pre) > code.korean-term`, {
  fontFamily: "inherit",
  fontSize: "0.9375em",
});

globalStyle(`${content} pre`, {
  padding: "1.25rem",
  borderRadius: "0.375rem",
  // 언어 표시가 없는 블록은 Prism 색을 받지 못하므로 배경과 함께 글자색도 정한다
  color: vars.colors.codeBlockText,
  backgroundColor: vars.colors.codeBlockBackground,
  fontSize: "0.85rem",
  lineHeight: 1.7,
  overflowX: "auto",
});

globalStyle(`${content} pre, ${content} pre code`, {
  fontVariantLigatures: "none",
});

// 좁은 화면에서는 양옆 여백까지 써서 한 줄에 더 담고, 코드의 왼쪽 끝을 본문과 맞춘다
globalStyle(`${content} > pre`, {
  "@media": {
    [narrow]: {
      marginRight: "-1.25rem",
      marginLeft: "-1.25rem",
      borderRadius: 0,
    },
  },
});

// 흰 스크린샷이 흰 배경에 묻히지 않게 가는 테두리를 두른다
globalStyle(`${content} :is(.blur-image-wrapper, img)`, {
  borderRadius: "0.375rem",
});

globalStyle(`${content} img`, {
  outline: `1px solid ${vars.colors.hairline}`,
  outlineOffset: "-1px",
});

// 상자는 본문보다 넓게 쓰되, 코드의 왼쪽 끝은 본문과 맞춘다
globalStyle(`${content} > pre`, {
  "@media": {
    [wide]: { paddingLeft: vars.sizes.mediaBleed },
  },
});

globalStyle(`${content} > pre, ${content} > figure:not(.image-slider)`, {
  "@media": {
    [wide]: {
      marginRight: `calc(-1 * ${vars.sizes.mediaBleed})`,
      marginLeft: `calc(-1 * ${vars.sizes.mediaBleed})`,
    },
  },
});

globalStyle(`${content} .image-slider`, {
  position: "relative",
  left: "50%",
  display: "flex",
  gap: "0.75rem",
  width: "calc(100vw - 2rem)",
  maxWidth: "72rem",
  marginTop: "2.5rem",
  marginBottom: "2.5rem",
  padding: "0 0.25rem 0.75rem",
  overflowX: "auto",
  overscrollBehaviorInline: "contain",
  scrollPaddingInline: "0.25rem",
  scrollSnapType: "x mandatory",
  backgroundColor: vars.colors.background,
  transform: "translateX(-50%)",
  WebkitOverflowScrolling: "touch",
  "@media": {
    // 옆에 목차가 있는 화면에서는 목차를 덮지 않게 코드 상자와 같은 폭만 쓴다. 0.5rem은 좌우 padding만큼이다
    [withRail]: { width: `calc(100% + 2 * ${vars.sizes.mediaBleed} + 0.5rem)` },
    "screen and (hover: hover) and (pointer: fine)": {
      scrollbarColor: "transparent transparent",
      scrollbarWidth: "thin",
    },
  },
});

globalStyle(`${content} .image-slider:hover`, {
  "@media": {
    "screen and (hover: hover) and (pointer: fine)": {
      scrollbarColor: `${vars.colors.textMuted} transparent`,
    },
  },
});

globalStyle(`${content} .image-slider::-webkit-scrollbar`, {
  "@media": {
    "screen and (hover: hover) and (pointer: fine)": {
      height: "0.5rem",
    },
  },
});

globalStyle(`${content} .image-slider::-webkit-scrollbar-track`, {
  "@media": {
    "screen and (hover: hover) and (pointer: fine)": {
      backgroundColor: "transparent",
    },
  },
});

globalStyle(`${content} .image-slider::-webkit-scrollbar-thumb`, {
  "@media": {
    "screen and (hover: hover) and (pointer: fine)": {
      borderRadius: "999px",
      backgroundColor: "transparent",
    },
  },
});

globalStyle(
  `${content} .image-slider:hover::-webkit-scrollbar-thumb, ${content} .image-slider::-webkit-scrollbar-thumb:active`,
  {
    "@media": {
      "screen and (hover: hover) and (pointer: fine)": {
        backgroundColor: vars.colors.textMuted,
      },
    },
  }
);

globalStyle(`${content} .image-slider:focus-visible`, {
  borderRadius: "0.25rem",
  outline: `0.125rem solid ${vars.colors.accent}`,
  outlineOffset: "0.25rem",
});

globalStyle(`${content} .image-slider > figure`, {
  flex: "0 0 auto",
  width: "auto",
  height: "clamp(22rem, 56vw, 40rem)",
  maxWidth: "min(82vw, 100%)",
  margin: 0,
  aspectRatio: "var(--image-slider-aspect-ratio, 4 / 5)",
  scrollSnapAlign: "start",
  scrollSnapStop: "always",
});

globalStyle(`${content} .image-slider > figure > .blur-image-wrapper`, {
  width: "100%",
  height: "100%",
  backgroundColor: vars.colors.surface,
});

globalStyle(`${content} .image-slider > figure > img`, {
  width: "100%",
  height: "100%",
  margin: 0,
  objectFit: "contain",
  backgroundColor: vars.colors.surface,
});

globalStyle(`${content} .image-slider figcaption`, {
  marginTop: "0.5rem",
  color: vars.colors.textMuted,
  fontSize: "0.875rem",
  lineHeight: 1.5,
  textAlign: "center",
});

export const footer = style({
  marginTop: "5rem",
  paddingTop: "2rem",
  borderTop: `1px solid ${vars.colors.hairline}`,
});

/* 댓글은 외부 iframe이라 안쪽을 바꿀 수 없다. 글의 일부로 보이지 않게 선과 여백으로 나눈다. */
export const comments = style({
  marginTop: "4rem",
  paddingTop: "2rem",
  borderTop: `1px solid ${vars.colors.hairline}`,
});
