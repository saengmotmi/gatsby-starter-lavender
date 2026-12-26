import { style } from "@vanilla-extract/css";

export const container = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "1.5rem 0",
});

export const title = style({
  fontSize: "1.0625rem",
  fontWeight: 700,
  letterSpacing: "-0.01em",
});
