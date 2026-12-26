/** 브라우저 안에서 실행된다. 렌더된 글자 상자를 직접 재므로 CSS 구현 방식과 무관하다. */
export function probePage() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  const toRgba = (color) => {
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = "rgba(0,0,0,0)";
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    return [...context.getImageData(0, 0, 1, 1).data];
  };
  const luminance = ([r, g, b]) => {
    const f = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (a, b) => {
    const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  const oklch = ([r, g, b]) => {
    const f = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    const [R, G, B] = [f(r), f(g), f(b)];
    const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
    const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
    const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
    const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    return { c: Math.hypot(a, bb), h: ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360 };
  };
  const visible = (element) => {
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return rect.width > 1 && rect.height > 1 && style.visibility !== "hidden" && Number(style.opacity) > 0.05;
  };
  const backgroundOf = (element) => {
    for (let node = element; node; node = node.parentElement) {
      const color = toRgba(getComputedStyle(node).backgroundColor);
      if (color[3] > 200) return color;
    }
    return [255, 255, 255, 255];
  };
  const median = (values) => {
    const sorted = [...values].sort((a, b) => a - b);
    return sorted.length ? sorted[sorted.length >> 1] : null;
  };
  /** 문자를 실제 줄로 묶는다. 인라인 코드처럼 상자 높이가 다른 글자는 글자 중심으로 묶는다. */
  const linesOf = (element) => {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const lines = [];
    for (let node; (node = walker.nextNode()); ) {
      for (let i = 0; i < node.length; i++) {
        const range = document.createRange();
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const rect = range.getBoundingClientRect();
        if (!rect.width) continue;
        const center = (rect.top + rect.bottom) / 2;
        const line = lines.find((candidate) => Math.abs(candidate.center - center) < rect.height * 0.45);
        // 줄 끝의 띄어쓰기는 눈에 보이지 않으므로 오른쪽 끝을 잴 때 뺀다
        const right = /\s/.test(node.data[i]) ? -Infinity : rect.right;
        if (line) {
          line.count++;
          line.right = Math.max(line.right, right);
        } else lines.push({ center, count: 1, right });
      }
    }
    return lines.sort((a, b) => a.center - b.center);
  };

  const blocks = [...document.querySelectorAll("p")].filter(
    (p) => visible(p) && p.textContent.trim().length > 40 && !p.closest("nav, aside, footer, pre")
  );
  const weights = new Map();
  for (const p of blocks) weights.set(p.parentElement, (weights.get(p.parentElement) ?? 0) + p.textContent.length);
  const root = [...weights].sort((a, b) => b[1] - a[1])[0]?.[0];
  if (!root) return null;
  const paragraphs = [...root.children].filter((e) => e.tagName === "P" && visible(e) && e.textContent.trim().length > 40);
  // 코드 블록이 많은 기술 글이 표본에서 빠지지 않도록 문장만으로 한글 비율을 구한다.
  const prose = paragraphs.map((p) => p.textContent).join("");
  const hangul = (prose.match(/[가-힣]/g) ?? []).length / Math.max(1, prose.replace(/\s/g, "").length);
  if (paragraphs.length < 4) return { paragraphs: paragraphs.length, hangul };

  const sample = paragraphs.slice(0, 20);
  const style = getComputedStyle(sample[0]);
  const fontSize = parseFloat(style.fontSize);
  const single = document.createElement("div");
  single.style.cssText = "position:absolute;visibility:hidden;line-height:normal;padding:0;margin:0;border:0";
  single.style.font = style.font;
  single.style.lineHeight = "normal";
  single.textContent = "가";
  document.body.append(single);
  const singleSpacing = single.getBoundingClientRect().height;
  single.remove();

  const pitches = [], fullLines = [], advances = [], lineEndGaps = [];
  const measured = new Map(sample.map((p) => [p, linesOf(p)]));
  for (const [p, lines] of measured) {
    for (let i = 1; i < lines.length; i++) pitches.push(lines[i].center - lines[i - 1].center);
    fullLines.push(...lines.slice(0, -1).map((line) => line.count));
    // <br>로 일부러 바꾼 줄은 줄바꿈 방식과 무관하다
    if (!p.querySelector("br, img")) {
      const edge = p.getBoundingClientRect().right - parseFloat(getComputedStyle(p).paddingRight);
      lineEndGaps.push(...lines.slice(0, -1).map((line) => (edge - line.right) / fontSize));
    }
    const next = p.nextElementSibling;
    if (next && measured.has(next) && lines.length && measured.get(next).length) {
      advances.push(measured.get(next)[0].center - lines.at(-1).center);
    }
  }

  let textLength = 0, tightLength = 0;
  const tight = {};
  for (const element of root.querySelectorAll("p, li, blockquote, td, dd")) {
    if (!visible(element) || element.closest("pre, nav, aside")) continue;
    const own = [...element.childNodes]
      .filter((n) => n.nodeType === 3 || (n.nodeType === 1 && getComputedStyle(n).display.startsWith("inline")))
      .map((n) => n.textContent).join("").trim().length;
    if (!own) continue;
    const s = getComputedStyle(element);
    const size = parseFloat(s.fontSize);
    const height = s.lineHeight === "normal" ? (singleSpacing / fontSize) * size : parseFloat(s.lineHeight);
    textLength += own;
    if (height / size < 1.495) {
      tightLength += own;
      tight[element.tagName] = (tight[element.tagName] ?? 0) + own;
    }
  }

  const proximities = [];
  for (const heading of root.querySelectorAll(":scope > h1, :scope > h2, :scope > h3")) {
    const [before, after] = [heading.previousElementSibling, heading.nextElementSibling];
    if (before?.tagName !== "P" || after?.tagName !== "P" || !before.textContent.trim()) continue;
    const range = document.createRange();
    range.selectNodeContents(heading);
    const text = range.getBoundingClientRect();
    const above = text.top - before.getBoundingClientRect().bottom;
    const below = after.getBoundingClientRect().top - text.bottom;
    if (below > 0) proximities.push(above / below);
  }

  const chromatic = [];
  for (const element of document.body.querySelectorAll("*")) {
    if (element.closest("pre, svg, iframe, canvas, video, noscript, script, style, .katex") || !visible(element)) continue;
    const area = element.getBoundingClientRect();
    const add = (color, kind) => {
      const rgba = toRgba(color);
      if (rgba[3] < 40) return;
      const { c, h } = oklch(rgba);
      if (c > 0.06) chromatic.push({ h, kind, area: area.width * area.height });
    };
    for (const pseudo of [null, "::before", "::after"]) {
      const s = getComputedStyle(element, pseudo);
      if (pseudo && (s.content === "none" || s.content === "normal")) continue;
      add(s.backgroundColor, "background");
      if (parseFloat(s.borderBottomWidth) > 0 && s.borderBottomStyle !== "none") add(s.borderBottomColor, "border");
      if (parseFloat(s.borderLeftWidth) > 0 && s.borderLeftStyle !== "none") add(s.borderLeftColor, "border");
      const hasText = pseudo ? s.content.length > 2 : [...element.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
      if (hasText) add(s.color, "text");
    }
  }
  const hues = [...new Set(chromatic.map(({ h }) => Math.round(h)))].sort((a, b) => a - b);
  let families = hues.length ? 1 : 0;
  for (let i = 1; i < hues.length; i++) if (hues[i] - hues[i - 1] > 25) families++;
  if (families > 1 && hues[0] + 360 - hues.at(-1) <= 25) families--;

  const page = backgroundOf(root);
  const inlineCode = [...root.querySelectorAll("p code, li code")].find(visible);
  const codeStyle = inlineCode && getComputedStyle(inlineCode);
  return {
    paragraphs: paragraphs.length,
    hangul,
    fontSize,
    lineHeight: median(pitches) / fontSize,
    paragraphAdvance: advances.length ? median(advances) / singleSpacing : null,
    charsPerLine: fullLines.reduce((a, b) => a + b, 0) / fullLines.length,
    lineEndGap: lineEndGaps.length ? lineEndGaps.reduce((a, b) => a + b, 0) / lineEndGaps.length : null,
    tightTextShare: (tightLength / textLength) * 100,
    tight,
    textLength,
    tightLength,
    contrast: ratio(toRgba(style.color), page),
    accentHues: families,
    hues,
    inlineCodeContrast: inlineCode ? ratio(backgroundOf(inlineCode), page) : null,
    inlineCodeSize: inlineCode ? parseFloat(codeStyle.fontSize) / parseFloat(getComputedStyle(inlineCode.parentElement).fontSize) : null,
    headingProximity: proximities.length ? median(proximities) : null,
    firstBodyScreens: (paragraphs[0].getBoundingClientRect().top + scrollY) / innerHeight,
  };
}
