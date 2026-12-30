import { brailleToSvg } from "./dots.js";

const PKG = "https://cdn.jsdelivr.net/npm/braillify@2.5.3/pkg/";
const DEFAULTS = { text: "안녕하세요", paper: "#0b6350", ink: "#f3faf7", columns: "16", empty: "1" };
const $ = (id) => document.getElementById(id);
const buttons = [$("png"), $("svg"), $("link")];
let encode;
let svg = "";

// 설정은 # 뒤에 둔다. 이 부분은 서버로 전송되지 않는다.
function readHash() {
  const q = { ...DEFAULTS, ...Object.fromEntries(new URLSearchParams(location.hash.slice(1))) };
  $("text").value = q.text.slice(0, 100);
  $("paper").value = q.paper;
  $("ink").value = q.ink;
  $("columns").value = q.columns;
  $("empty").checked = q.empty === "1";
}

function shareUrl() {
  const q = new URLSearchParams({
    text: $("text").value,
    paper: $("paper").value,
    ink: $("ink").value,
    columns: $("columns").value,
    empty: $("empty").checked ? "1" : "0",
  });
  return `${location.origin}${location.pathname}#${q}`;
}

function say(message, error = false) {
  $("message").textContent = message;
  $("message").classList.toggle("error", error);
}

const canEncode = (s) => {
  try {
    encode(s);
    return true;
  } catch {
    return false;
  }
};

// 글자별로 바꾼 것을 이어 붙여 낱말과 같을 때만 글자로 나눈다.
// "그래서"처럼 통째로 줄여 쓰는 낱말은 낱말로 보여 준다.
function pairs(text) {
  return text.split(/\s+/).filter(Boolean).flatMap((word) => {
    const whole = encode(word);
    const chars = [...word];
    if (!chars.every(canEncode)) return [[word, whole]];
    const cells = chars.map(encode);
    return cells.join("") === whole ? chars.map((c, i) => [c, cells[i]]) : [[word, whole]];
  });
}

function render() {
  const text = $("text").value.trim();
  const columns = $("columns").valueAsNumber;
  $("card").style.setProperty("--paper", $("paper").value);
  svg = "";
  try {
    if (!text) return say("바꿀 말을 적어 주세요.");
    if (!(columns >= 4 && columns <= 40)) return say("한 줄은 4칸에서 40칸까지 됩니다.", true);
    const bad = [...new Set(text.replace(/\s/g, ""))].filter((c) => !canEncode(c));
    let braille;
    try {
      braille = encode(text);
    } catch {
      return say(bad.length ? `점자로 바꿀 수 없는 글자가 있습니다: ${bad.join(" ")}` : "이 문장은 점자로 바꾸지 못했습니다.", true);
    }
    svg = brailleToSvg(braille, {
      columns: Math.trunc(columns),
      paper: $("paper").value,
      ink: $("ink").value,
      empty: $("empty").checked,
      title: `점자로 쓴 ${text}`,
    });
    $("pairs").replaceChildren(
      ...pairs(text).map(([source, cells]) => {
        const li = document.createElement("li");
        const span = document.createElement("span");
        span.className = "cells";
        span.textContent = cells;
        li.append(span, source);
        return li;
      }),
    );
    say("");
  } finally {
    $("card").innerHTML = svg;
    $("reading").hidden = !svg;
    for (const b of buttons) b.disabled = !svg;
  }
}

function save(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}

async function savePng() {
  const image = new Image();
  image.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  await image.decode();
  const scale = 2000 / Math.max(image.width, image.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
  canvas.toBlob((blob) => save(blob, "braille.png"), "image/png");
}

$("svg").onclick = () => save(new Blob([svg], { type: "image/svg+xml" }), "braille.svg");
$("png").onclick = () => savePng().catch(() => say("PNG를 만들지 못했습니다. SVG로 저장해 보세요.", true));
$("link").onclick = () =>
  navigator.clipboard.writeText(shareUrl()).then(
    () => say("링크를 복사했습니다. 적은 글이 링크에 들어 있습니다."),
    () => {
      history.replaceState(null, "", shareUrl());
      say("복사하지 못했습니다. 주소창의 링크를 복사해 주세요.", true);
    },
  );
$("form").oninput = () => encode && render();
$("form").onsubmit = (e) => e.preventDefault();
window.onhashchange = () => {
  readHash();
  if (encode) render();
};

readHash();
try {
  const [glue, wasm] = await Promise.all([import(`${PKG}index_bg.js`), fetch(`${PKG}index_bg.wasm`)]);
  const { instance } = await WebAssembly.instantiateStreaming(wasm, { "./index_bg.js": glue });
  glue.__wbg_set_wasm(instance.exports);
  instance.exports.__wbindgen_start();
  encode = (s) => glue.encodeToUnicode(s);
  render();
} catch {
  say("점자 변환기를 불러오지 못했습니다. 인터넷 연결을 확인하고 새로고침해 주세요.", true);
}
