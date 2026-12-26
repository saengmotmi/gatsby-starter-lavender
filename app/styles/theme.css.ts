import { createTheme, createThemeContract } from "@vanilla-extract/css";

/**
 * 색은 무채색 다섯 단계와 포인트 한 가지뿐이다. 포인트를 바꾸려면 accent 값만 바꾼다.
 * 색을 추가하면 experiments/readability 의 accentHues 예산(1개)을 넘는다.
 */
export const vars = createThemeContract({
  colors: {
    background: null,
    surface: null,
    hairline: null,
    textMuted: null,
    text: null,
    accent: null,
    codeBlockBackground: null,
  },
  sizes: {
    contentWidth: null,
    mediaBleed: null,
  },
  transitions: {
    color: null,
  },
});

const common = {
  sizes: {
    // 본문 17px 기준 한 줄 50자 안팎
    contentWidth: "37.5rem",
    // 코드와 이미지는 본문 폭보다 양옆으로 이만큼 넓게 쓴다
    mediaBleed: "3.25rem",
  },
  transitions: {
    color: "0.2s ease-in",
  },
};

export const lightTheme = createTheme(vars, {
  colors: {
    background: "#fff",
    surface: "#f4f4f4",
    hairline: "#e4e4e4",
    textMuted: "#595959",
    text: "#111",
    accent: "#3b1de2",
    codeBlockBackground: "#161616",
  },
  ...common,
});

export const darkTheme = createTheme(vars, {
  colors: {
    background: "#111",
    surface: "#1f1f1f",
    hairline: "#303030",
    textMuted: "#a8a8a8",
    text: "#ededed",
    accent: "#b9acff",
    codeBlockBackground: "#1c1c1c",
  },
  ...common,
});
