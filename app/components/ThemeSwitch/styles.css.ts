import { style } from "@vanilla-extract/css";

import { darkTheme } from "~/styles/theme.css";

export const button = style({
  display: "grid",
  placeItems: "center",
  width: "2.75rem",
  height: "2.75rem",
  marginRight: "-0.8125rem",
  border: 0,
  borderRadius: "50%",
  background: "none",
  cursor: "pointer",
});

export const icon = style({
  width: "1.125rem",
  height: "1.125rem",
  border: "1.5px solid currentColor",
  borderRadius: "50%",
  background: "linear-gradient(90deg, currentColor 50%, transparent 50%)",
  selectors: {
    [`.${darkTheme} &`]: {
      transform: "rotate(180deg)",
    },
  },
});
