import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const container = style({
  display: "grid",
  gridTemplateColumns: "repeat(1, minmax(0, 1fr))",
  gap: "1rem",
  marginTop: "1.5rem",
  listStyle: "none",
  "@media": {
    "screen and (min-width: 40em)": {
      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    },
  },
});

export const item = style({});

export const card = style({
  height: "100%",
  border: `1px solid ${vars.colors.hairline}`,
  borderRadius: "0.375rem",
  ":hover": {
    borderColor: vars.colors.text,
  },
});

export const link = style({
  display: "flex",
  flexDirection: "column",
  gap: "0.5rem",
  height: "100%",
  padding: "1.125rem 1.25rem",
});

export const date = style({
  color: vars.colors.textMuted,
  fontSize: "0.875rem",
  fontVariantNumeric: "tabular-nums",
});

export const title = style({
  fontSize: "1.0625rem",
});

export const description = style({
  color: vars.colors.textMuted,
  fontSize: "0.9375rem",
  lineHeight: 1.65,
  wordBreak: "keep-all",
});
