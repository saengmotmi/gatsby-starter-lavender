import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const container = style({
  marginTop: "3rem",
});

export const navigationList = style({
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: "1.5rem",
  listStyle: "none",
});

export const postLink = style({
  display: "block",
  padding: "0.5rem 0",
  fontSize: "0.9375rem",
  wordBreak: "keep-all",
  ":hover": {
    color: vars.colors.accent,
  },
});

export const nextLink = style([postLink, { textAlign: "right" }]);
