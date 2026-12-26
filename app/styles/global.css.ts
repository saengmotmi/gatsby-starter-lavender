import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const globalStyleMarker = style({});

export const monospace = '"Fira Code", "Pretendard", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

globalStyle(":root", {
  fontFamily:
    '"Pretendard", -apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  lineHeight: 1.5,
  textRendering: "optimizeLegibility",
  WebkitTextSizeAdjust: "100%",
});

globalStyle("*", {
  boxSizing: "border-box",
  margin: 0,
  padding: 0,
});

globalStyle("html", {
  minHeight: "100vh",
});

globalStyle("body", {
  minHeight: "100vh",
  color: vars.colors.text,
  backgroundColor: vars.colors.background,
  transition: `color ${vars.transitions.color}, background-color ${vars.transitions.color}`,
});

globalStyle("::selection", {
  color: vars.colors.background,
  backgroundColor: vars.colors.accent,
});

globalStyle(":focus-visible", {
  outline: `2px solid ${vars.colors.accent}`,
  outlineOffset: "3px",
});

globalStyle("a", {
  color: "inherit",
  textDecoration: "none",
});

globalStyle("button", {
  color: "inherit",
  font: "inherit",
});

globalStyle("h1, h2, h3, h4, h5, h6", {
  lineHeight: 1.4,
  letterSpacing: "-0.015em",
  textWrap: "balance",
  wordBreak: "keep-all",
});

globalStyle("hr", {
  marginTop: "3rem",
  marginBottom: "3rem",
  border: 0,
  borderTop: `1px solid ${vars.colors.hairline}`,
});

globalStyle("img", {
  display: "block",
  margin: "0 auto",
  maxWidth: "100%",
});

globalStyle(".blur-image-wrapper", {
  position: "relative",
  display: "block",
  width: "100%",
  maxWidth: "100%",
  margin: "0 auto",
  overflow: "hidden",
  backgroundColor: vars.colors.surface,
});

globalStyle(".blur-image-wrapper::before", {
  position: "absolute",
  inset: 0,
  backgroundImage: "var(--blur-placeholder)",
  backgroundPosition: "center",
  backgroundSize: "cover",
  content: "",
  filter: "blur(18px)",
  opacity: 0.75,
  transform: "scale(1.08)",
});

globalStyle(".blur-image-wrapper > .blur-image", {
  position: "absolute",
  inset: 0,
  zIndex: 1,
  width: "100%",
  height: "100%",
  maxWidth: "none",
  margin: 0,
  objectFit: "contain",
});

globalStyle("table", {
  width: "100%",
  borderCollapse: "collapse",
});

globalStyle("tr", {
  borderBottom: `1px solid ${vars.colors.hairline}`,
});

globalStyle("th, td", {
  padding: "0.75rem 1rem 0.75rem 0",
  textAlign: "left",
  verticalAlign: "top",
});

globalStyle("article", {
  overflowWrap: "break-word",
});
