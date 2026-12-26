import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const container = style({
  display: "grid",
  gridTemplateColumns: "3.5rem auto",
  columnGap: "1rem",
  alignItems: "center",
});

globalStyle(`${container} .profile-image`, {
  width: "3.5rem",
  height: "3.5rem",
  borderRadius: "50%",
});

export const wrapper = style({
  color: vars.colors.textMuted,
  fontSize: "0.9375rem",
});

export const name = style({
  color: vars.colors.text,
  fontSize: "1rem",
});

export const description = style({
  wordBreak: "keep-all",
});

export const externalLinks = style({
  display: "flex",
  gap: "1em",
  marginTop: "0.25rem",
  listStyle: "none",
});

export const linkItem = style({
  color: vars.colors.accent,
});
