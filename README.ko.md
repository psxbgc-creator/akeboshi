# 아케보시 (曙星)

**빛의 거인이 실제 지도로 만든 도쿄를 지킵니다. HTML 파일 하나로 된 브라우저 게임입니다.**

[플레이](https://akeboshi.neonprecinct.com) · [English](README.md) · [日本語](README.ja.md)

해 질 녘 신주쿠, 비 오는 밤 시부야, 새벽 긴자에서 거대 괴수 셋과 싸웁니다. 길과 건물 외곽, 상당수 건물의 높이는 공개 지도 데이터(건물 약 7만 7천 채)에서 왔습니다. 건물은 맞은 자리에 구멍이 나고, 피해가 쌓이면 무너집니다. 차와 전철과 사람은 달아납니다.

- three.js(WebGL2)로 만들었고, 플레이 중에는 서버도 통신도 쓰지 않습니다.
- 한국어, 일본어, 영어, 중국어(간체)를 지원합니다.
- 히어로와 괴수의 몸, 간판, 소리는 이 저장소의 코드가 만들어 냅니다. 대화창 그림은 AI 이미지 도구로 만들었습니다.

## 실행하기

Node.js 20 이상이 필요합니다.

```sh
npm install
npm run build      # dist/index.html 이 만들어집니다
npx http-server dist
```

`dist/index.html` 하나가 게임 전체입니다. 주소 뒤에 `?bot`을 붙이면 자동 조종이 플레이합니다. 조작은 게임의 "조작 방법"에 있습니다.

## 도시와 괴수 만들기

- [제작 방법](docs/MAKING.ko.md)
- [도시와 괴수 추가하기](docs/ADD_CITY_AND_MONSTER.ko.md): 반드시 지켜야 하는 3대 규칙이 들어 있습니다

다음에 구할 도시를 추천하고 싶다면 소개 글의 댓글이나 이슈로 남겨 주세요.

## 이용 조건

| 부분 | 조건 |
|---|---|
| 코드 (`src/*.js`, `src/index.html`, `tools/`, `test/`, `build.mjs`). 아래의 캐릭터와 이야기 부분은 제외 | [MIT](LICENSE) |
| 캐릭터, 대화창 그림, 이야기, 간판 그림 | [CC BY-NC 4.0](LICENSE-ASSETS.md): 출처 표시, 비상업 |
| 지도 데이터 (`data/`, `src/assets/city.bin`) | [ODbL 1.0](LICENSE-DATA.md) |
| 글꼴, 동작 데이터, three.js | 각자의 조건, [출처](CREDITS.md) 참고 |

지도 데이터 © OpenStreetMap contributors, Microsoft, Shi et al. (CC BY 4.0), Overture Maps Foundation 제공.

[psxbgc-creator](https://github.com/psxbgc-creator)가 기획하고 Anthropic의 AI 모델 Claude가 코드를 썼습니다. 건물 외벽과 가게 간판은 새로 그린 가상의 것이며 실제 가게의 모습이 아닙니다.
