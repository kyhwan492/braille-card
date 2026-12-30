#!/usr/bin/env node
import { parseArgs } from "node:util";
import { encodeToUnicode } from "braillify";
import { brailleToSvg } from "./dots.js";

const USAGE = `쓰기: braille-card "김용환" > name.svg
  --paper "#0b6350"  바탕색
  --ink "#f3faf7"    점 색
  --columns 16       한 줄에 넣을 칸 수
  --no-empty         빈 점 자리를 그리지 않기`;

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      paper: { type: "string" },
      ink: { type: "string" },
      columns: { type: "string" },
      "no-empty": { type: "boolean" },
      help: { type: "boolean", short: "h" },
    },
  });
  const text = positionals.join(" ");
  if (values.help || !text) {
    console.error(USAGE);
    process.exit(values.help ? 0 : 1);
  }
  const { paper, ink, columns } = values;
  console.log(
    brailleToSvg(encodeToUnicode(text), {
      paper,
      ink,
      columns: columns && Number(columns),
      empty: !values["no-empty"],
      title: text,
    }),
  );
} catch (e) {
  console.error(`바꾸지 못했습니다: ${e.message ?? e}`);
  process.exit(1);
}
