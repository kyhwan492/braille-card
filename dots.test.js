import test from "node:test";
import assert from "node:assert/strict";
import { encodeToUnicode } from "braillify";
import { brailleToSvg, wrap } from "./dots.js";

const dots = (svg) => [...svg.matchAll(/cx="(\d+)" cy="(\d+)" r="4.5"/g)].map((m) => `${m[1]},${m[2]}`);

test("점 번호와 자리가 맞다", () => {
  assert.deepEqual(dots(brailleToSvg("⠁")), ["0,0"]);
  assert.deepEqual(dots(brailleToSvg("⠈")), ["11,0"]);
  assert.deepEqual(dots(brailleToSvg("⠠")), ["11,22"]);
  assert.equal(dots(brailleToSvg("⠿")).length, 6);
});

test("이름을 점역해 그린다", () => {
  const braille = encodeToUnicode("김용환");
  assert.equal(braille, "⠈⠕⠢⠬⠶⠚⠧⠒");
  assert.equal(dots(brailleToSvg(braille)).length, 1 + 3 + 2 + 3 + 4 + 3 + 4 + 2);
});

test("낱말 사이에서 줄을 나눈다", () => {
  assert.deepEqual(wrap("⠁⠁⠀⠃⠃⠀⠉", 5), ["⠁⠁⠀⠃⠃", "⠉"]);
  assert.deepEqual(wrap("⠁⠁⠁⠁⠁⠀⠃", 2), ["⠁⠁", "⠁⠁", "⠁", "⠃"]);
  assert.deepEqual(wrap("⠁\n⠃"), ["⠁", "⠃"]);
});

test("링크로 들어온 값이 마크업이 되지 않는다", () => {
  assert.throws(() => brailleToSvg("⠁", { ink: '"/><script>' }));
  assert.ok(!brailleToSvg("⠁", { title: "<script>" }).includes("<script>"));
});
