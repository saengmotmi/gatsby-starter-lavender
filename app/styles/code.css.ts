import { globalStyle } from "@vanilla-extract/css";

import { monospace } from "~/styles/global.css";
import { vars } from "~/styles/theme.css";

/**
 * 코드 색은 본문과 같은 무채색에 포인트 색 계열만 쓴다.
 * 문법 구조(키워드, 태그)는 포인트 색, 값(문자열, 숫자)은 같은 계열의 황토색, 설명과 기호는 연한 회색이다.
 */
globalStyle('pre[class*="language-"], pre > code', {
  fontFamily: monospace,
  whiteSpace: "pre",
  wordBreak: "normal",
  overflowWrap: "normal",
  tabSize: 2,
  hyphens: "none",
});

globalStyle(":is(.token.comment, .token.prolog, .token.doctype, .token.cdata, .token.punctuation, .token.operator)", {
  color: vars.colors.textMuted,
});

globalStyle(":is(.token.keyword, .token.tag, .token.atrule, .token.important)", {
  color: vars.colors.accent,
});

globalStyle(
  ":is(.token.string, .token.template-string, .token.attr-value, .token.char, .token.number, .token.boolean, .token.regex, .token.escape)",
  {
    color: vars.colors.codeValue,
  }
);

// 태그와 문자열 안에 다시 나오는 기호, 속성, 식은 바깥 색을 물려받지 않게 한다
globalStyle(":is(.token.tag, .token.attr-value) .token.punctuation", {
  color: vars.colors.textMuted,
});

globalStyle(":is(.token.attr-name, .token.interpolation, .token.tag .token.script, .token.plain-text)", {
  color: vars.colors.codeBlockText,
});
