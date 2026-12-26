import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const root = style({
  display: "flex",
  minHeight: "100vh",
});

export const container = style({
  display: "flex",
  flexDirection: "column",
  width: "100%",
  maxWidth: `calc(${vars.sizes.contentWidth} + 2.5rem)`,
  margin: "0 auto",
  paddingRight: "1.25rem",
  paddingLeft: "1.25rem",
});
