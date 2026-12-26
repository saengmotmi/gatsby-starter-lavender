import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const container = style({
  marginTop: "auto",
  paddingTop: "4rem",
  paddingBottom: "2rem",
  color: vars.colors.textMuted,
  fontSize: "0.875rem",
});
