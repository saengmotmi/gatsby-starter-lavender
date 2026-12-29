import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const listFilter = style({
  display: "flex",
  gap: "1.25rem",
  marginTop: "3rem",
  borderBottom: `1px solid ${vars.colors.hairline}`,
});

export const filterLink = style({
  marginBottom: "-1px",
  padding: "0.625rem 0",
  borderBottom: "2px solid transparent",
  color: vars.colors.textMuted,
  selectors: {
    // Fleeting은 All에 들어가지 않으므로 떨어뜨려 둔다
    "&:last-child": { marginLeft: "auto" },
  },
});

export const filterLinkCurrent = style([
  filterLink,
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
