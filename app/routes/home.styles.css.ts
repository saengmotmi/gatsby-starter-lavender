import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const listFilter = style({
  display: "flex",
  gap: "1.25rem",
  marginTop: "3rem",
  borderBottom: `1px solid ${vars.colors.hairline}`,
});

export const filterButton = style({
  marginBottom: "-1px",
  padding: "0.625rem 0",
  border: 0,
  borderBottom: "2px solid transparent",
  background: "none",
  color: vars.colors.textMuted,
  cursor: "pointer",
});

export const filterButtonSelected = style([
  filterButton,
  {
    borderBottomColor: vars.colors.text,
    color: vars.colors.text,
    fontWeight: 700,
  },
]);

export const emptyMessage = style({
  marginTop: "1.5rem",
  color: vars.colors.textMuted,
});
