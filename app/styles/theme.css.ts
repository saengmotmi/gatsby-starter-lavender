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
    textQuote: null,
    quoteLine: null,
    accent: null,
    codeBlockBackground: null,
    codeBlockText: null,
    codeValue: null,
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
    // 본문 17px 기준 한 줄 약 50자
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
    textQuote: "#4a4a4a",
    quoteLine: "#d0d0d0",
    accent: "#a8431c",
    codeBlockBackground: "#f7f7f7",
    codeBlockText: "#111",
    codeValue: "#7a5716",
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
    textQuote: "#bdbdbd",
    quoteLine: "#444",
    accent: "#f0a27e",
    codeBlockBackground: "#1c1c1c",
    codeBlockText: "#ededed",
    codeValue: "#d8bd8c",
  },
  ...common,
});
