import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const item = style({
  padding: "1.25rem 0",
  selectors: {
    "& + &": { borderTop: `1px solid ${vars.colors.hairline}` },
  },
});

export const heading = style({
  display: "flex",
  justifyContent: "space-between",
  columnGap: "1.25rem",
});

export const metadata = style({
  display: "flex",
  flexShrink: 0,
  columnGap: "0.625rem",
  color: vars.colors.textMuted,
  fontSize: "0.875rem",
  fontVariantNumeric: "tabular-nums",
  lineHeight: "1.75rem",
});

export const title = style({
  fontSize: "1.1875rem",
  lineHeight: "1.75rem",
});

export const link = style({
  ":hover": {
    color: vars.colors.accent,
  },
});

export const description = style({
  display: "-webkit-box",
  marginTop: "0.375rem",
  overflow: "hidden",
  color: vars.colors.textMuted,
  fontSize: "0.9375rem",
  lineHeight: 1.65,
  wordBreak: "keep-all",
  WebkitBoxOrient: "vertical",
  WebkitLineClamp: 2,
});
