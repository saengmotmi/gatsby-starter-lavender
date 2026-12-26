import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const item = style({
  display: "grid",
  rowGap: "0.25rem",
  padding: "1.5rem 0",
  borderTop: `1px solid ${vars.colors.hairline}`,
  "@media": {
    "screen and (min-width: 48em)": {
      gridTemplateColumns: "7rem 1fr",
    },
  },
});

export const date = style({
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
