// 유니코드 점자(U+2800~U+28FF)를 SVG로 그린다. 브라우저와 Node에서 같이 쓴다.

const DOT = 11; // 점 사이
const CELL = 26; // 칸 사이
const LINE = 48; // 줄 사이
const PAD = 16;
const R = 4.5;

const isHex = (c) => /^#[0-9a-f]{6}$/i.test(c);
const escapeXml = (s) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** 한 줄이 columns칸을 넘지 않게 낱말 사이에서 나눈다. 낱말이 더 길면 중간에서 끊는다. */
export function wrap(braille, columns = 16) {
  if (!Number.isInteger(columns) || columns < 1) throw new Error("columns는 1 이상의 정수여야 합니다.");
  const lines = [];
  for (const source of braille.split("\n")) {
    let line = "";
    for (let word of source.split(/[\u2800 ]+/).filter(Boolean)) {
      if (line && line.length + 1 + word.length <= columns) {
        line += "\u2800" + word;
        continue;
      }
      if (line) lines.push(line);
      for (; word.length > columns; word = word.slice(columns)) lines.push(word.slice(0, columns));
      line = word;
    }
    if (line) lines.push(line);
  }
  return lines;
}

/** 점자 문자열을 SVG 문자열로 바꾼다. */
export function brailleToSvg(
  braille,
  { columns = 16, paper = "#0b6350", ink = "#f3faf7", empty = true, title = "점자" } = {},
) {
  if (!isHex(paper) || !isHex(ink)) throw new Error("색은 #rrggbb로 적어 주세요.");
  const lines = wrap(braille, columns);
  if (!lines.length) throw new Error("그릴 점자가 없습니다.");

  let on = "";
  let off = "";
  lines.forEach((line, row) => {
    [...line].forEach((char, col) => {
      const bits = char.codePointAt(0) - 0x2800;
      if (bits < 0 || bits > 0x3f) throw new Error(`6점 점자가 아닙니다: ${char}`);
      if (!bits) return; // 띄어쓰기는 비워 둔다
      for (let d = 0; d < 6; d++) {
        const at = `cx="${col * CELL + (d > 2 ? DOT : 0)}" cy="${row * LINE + (d % 3) * DOT}"`;
        if (bits & (1 << d)) on += `<circle ${at} r="${R}"/>`;
        else if (empty) off += `<circle ${at} r="1"/>`;
      }
    });
  });

  const edge = PAD + R;
  const width = (Math.max(...lines.map((l) => l.length)) - 1) * CELL + DOT + edge * 2;
  const height = (lines.length - 1) * LINE + DOT * 2 + edge * 2;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width * 4}" height="${height * 4}" ` +
    `viewBox="${-edge} ${-edge} ${width} ${height}" role="img"><title>${escapeXml(title)}</title>` +
    `<path fill="${paper}" d="M${-edge} ${-edge}h${width}v${height}h${-width}z"/>` +
    `<g fill="${ink}">${on}${off && `<g opacity=".35">${off}</g>`}</g></svg>`
  );
}
