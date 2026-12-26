// 글에서 쓸 만한 HTML 태그. 여기에 없는 이름은 <Tidy First> 같은 책 제목으로 보고 글자로 남긴다.
const HTML_TAGS = new Set(
  (
    "a abbr audio b blockquote br caption center cite code col colgroup dd del details dfn div dl dt em figcaption figure " +
    "font h1 h2 h3 h4 h5 h6 hr i iframe img input ins kbd li mark ol p picture pre q ruby rt rp s samp section small " +
    "source span strike strong style sub summary sup svg table tbody td tfoot th thead time tr u ul var video wbr"
  ).split(" ")
);

/** `<`로 시작하는 조각이 실제 HTML(태그, 주석)인지 본다. */
export function isHtml(fragment) {
  const name = fragment.match(/^<\/?([a-z][a-z0-9-]*)/i)?.[1];
  return name ? HTML_TAGS.has(name.toLowerCase()) : true;
}

/** Markdown에서 목록과 공유 카드에 쓸 글자만 남긴다. */
export function stripMarkdown(markdown) {
  return (
    markdown
      .replace(/```[\s\S]*?```/g, " ")
      // 코드로 감싼 말은 문장의 일부이므로 남긴다. 안에 든 태그가 아래에서 지워지지 않게 표시해 둔다
      .replace(/`([^`\n]*)`/g, (_, code) => code.replaceAll("<", "\\<"))
      .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/(?<!\\)<\/?[a-z][^>]*>/gi, (tag) => (isHtml(tag) ? " " : tag))
      .replace(/^[ \t]*(?:[-*_][ \t]*){3,}$/gm, " ")
      .replace(/^[ \t]*(?:>[ \t]*)+/gm, "")
      .replace(/^[ \t]*(?:#{1,6}|[-*+])[ \t]+/gm, "")
      .replace(/\*\*|__|~~|\*/g, "")
      .replace(/\|/g, " ")
      .replace(/\\([^\w\s])/g, "$1")
      .replace(/\s+/g, " ")
      .trim()
  );
}
