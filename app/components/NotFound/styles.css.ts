import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const main = style({
  padding: "20vh 0 5rem",
});

export const code = style({
  color: vars.colors.textMuted,
  fontWeight: 700,
});

export const title = style({
  marginTop: "0.5rem",
  fontSize: "1.75rem",
  lineHeight: 1.4,
});

export const description = style({
  marginTop: "0.75rem",
  color: vars.colors.textMuted,
  wordBreak: "keep-all",
});

export const link = style({
  display: "inline-block",
  marginTop: "2rem",
  color: vars.colors.accent,
  textDecoration: "underline",
  textUnderlineOffset: "0.25em",
});
