import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

const wide = "screen and (min-width: 48em)";

export const group = style({
  borderTop: `1px solid ${vars.colors.text}`,
  selectors: {
    "& + &": { marginTop: "1.25rem" },
  },
  "@media": {
    [wide]: {
      display: "grid",
      gridTemplateColumns: "7rem 1fr",
    },
  },
});

export const year = style({
  paddingTop: "1.25rem",
  fontSize: "1.5rem",
  lineHeight: "1.75rem",
  fontVariantNumeric: "tabular-nums",
  "@media": {
    [wide]: {
      // 글이 많은 해를 훑는 동안 어느 해인지 보이게 한다
      position: "sticky",
      top: 0,
      alignSelf: "start",
      fontSize: "1.1875rem",
      paddingBottom: "1.25rem",
    },
  },
});

export const list = style({
  minWidth: 0,
  listStyle: "none",
});
