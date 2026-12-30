# 점자 카드 (braille-card)

Turn a name or a short sentence into a braille image (SVG or PNG). Built for Korean braille. Try it at <https://kyhwan492.github.io/braille-card/>.

이름이나 짧은 문장을 점자 그림으로 바꿉니다. 점역은 [braillify](https://github.com/dev-five-git/braillify)가 하고, 여기서는 그 결과를 SVG로 그립니다.

## 웹페이지

<https://kyhwan492.github.io/braille-card/>에서 바로 쓸 수 있습니다. 직접 띄우려면 정적 서버면 됩니다. 빌드가 없습니다.

```bash
python3 -m http.server 8000
```

PNG나 SVG로 저장하고 링크로 공유할 수 있습니다. 적은 글은 서버로 보내지 않습니다. 점자 변환기는 jsDelivr에서 받아 옵니다.

## 명령줄

Node 24.5 이상이 필요합니다.

```bash
npm install
node cli.js "김용환" > name.svg
node cli.js "사랑해 엄마" --paper "#f4d9e2" --ink "#5a1030" --columns 8 --no-empty > card.svg
```

## 코드

```js
import { encodeToUnicode } from "braillify";
import { brailleToSvg } from "./dots.js";

const svg = brailleToSvg(encodeToUnicode("김용환"), { paper: "#0b6350", ink: "#f3faf7" });
```

`dots.js`는 의존성이 없습니다. 6점 유니코드 점자라면 어느 언어든 그립니다.

## 쓰기 전에

- 화면으로 보는 그림입니다. 손으로 읽는 점자는 점의 높이와 간격이 정해져 있으니 안내판이나 명함에 그대로 찍지 마세요.
- 자동으로 바꾼 점자라 틀릴 수 있습니다. 고치기 어려운 곳에 쓰려면 점자를 아는 분에게 먼저 확인받으세요.

## 라이선스

MIT. braillify는 Apache-2.0입니다.
