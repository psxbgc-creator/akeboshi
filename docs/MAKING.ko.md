# 아케보시 제작 방법

방향은 사람이 정하고 매 버전을 직접 플레이했습니다. 코드는 Claude가 쓰고, 화면을 찍어 보며 고쳤습니다. 첫 플레이 버전과 여러 차례의 수정은 2026년 12월 29일에 이루어졌습니다.

## 지도에서 게임까지

| 단계 | 도구 | 결과 |
|---|---|---|
| 1. 지역 내려받기 | `tools/fetch_overture.py` | `data/*.parquet` |
| 2. 도시로 바꾸기 | `tools/build_city.py` | `src/assets/city.bin` (1.4MB) |
| 3. 몸 조각하기 | `tools/sculpt_hero.py`, `tools/sculpt_kaiju.py` | `data/*.npz` |
| 4. 줄이고 뼈와 색 넣기 | `tools/pack_char.py` | `src/assets/<이름>.bin` |
| 5. 사람 동작을 기술로 자르기 | `tools/pack_clips.py` | `src/assets/clips.bin` |
| 6. 간판 그리기 | `tools/signs.py` | `src/assets/signs.webp` |
| 7. 쓰는 글자만 남기기 | `tools/fonts.py` | `src/assets/fonts.js` |
| 8. 대화창 그림 줄이기 | `tools/faces.py` | `src/assets/faces.js` |
| 9. 파일 하나로 묶기 | `build.mjs` | `dist/index.html` |

결과물은 모두 저장소에 있으니, 무언가를 바꿀 때만 해당 단계를 돌리면 됩니다. Python 3과 `pip install -r tools/requirements.txt`가 필요합니다. 1~6단계는 `tools/` 폴더 안에서 실행하고, 7~8단계는 `npm run build:assets`로 실행합니다.

```sh
cd tools
python build_city.py
python sculpt_hero.py .005         && python pack_char.py hero 84000
python sculpt_kaiju.py garmus .0062  && python pack_char.py garmus 60000
python sculpt_kaiju.py shiorag .0062 && python pack_char.py shiorag 60000
python sculpt_kaiju.py nox .006      && python pack_char.py nox 60000
python pack_clips.py
python signs.py
```

`tools/requirements.txt`에 적힌 버전으로 돌렸을 때, gzip이 넣는 시각을 빼고 게임에 든 파일과 똑같이 나왔습니다.

## 가져다 쓸 만한 방법

- **도시:** 공개 지도에는 건물 높이가 빠진 곳이 많습니다. `build_city.py`는 가까운 건물의 높이, 바닥 넓이, 큰길까지의 거리, 번화한 정도로 빈 높이를 추정합니다. 벽과 창과 간판은 셰이더와 코드로 그려서 실제 건물 사진을 쓰지 않습니다.
- **몸:** 히어로와 괴수는 거리장(`tools/sdf.py`)으로 조각한 뒤 메시로 바꾸고 줄입니다. 숫자를 바꾸면 몸이 바뀝니다.
- **대화창 그림:** 미오, 쿠제, 녹스의 그림은 글로 쓴 요청으로 OpenAI의 이미지 도구에서 만들었고, 실제 인물이 아닙니다. 원본은 `portraits/`에 있습니다.
- **동작:** 주먹, 발차기, 걷기는 실제 사람의 동작 기록입니다. 비행, 광선, 던지기는 `src/poses.js`에 쓴 자세입니다.
- **파괴**(`src/destroy.js`): 맞은 자리에 구멍이 나고, 버티지 못하면 층층이 주저앉거나 꺾여 쓰러집니다.
- **카메라:** 멀리 위에서 내려다보고 돌지 않습니다. 거인이 잘 보이고 도시가 커 보입니다.
- **언어**(`src/i18n.js`): 한국어 문장을 열쇠로 쓰고 옆에 세 언어를 둡니다.

## 검사

`test/`의 스크립트는 빌드한 게임을 화면 없는 브라우저로 엽니다. 먼저 `npx playwright install chromium`을 실행하세요.

| 명령 | 확인하는 것 |
|---|---|
| `npm run test:ui` | 화면 9개에서 글자가 겹치거나 넘치거나 잘리는 곳 |
| `node test/ui.mjs 780 360 "touch&lang=ja" ja` | 같은 검사를 한 언어로 (`ko`, `en`, `ja`, `zh`) |
| `npm run test:full` | 자동 조종이 쉬움으로 결말까지 가는지 |
| `npm run test:clip` | 결말까지 가면서 몸, 차, 전철, 사람이 서 있는 건물 속에 얼마나 들어가는지 |
| `npm run test:fly` | 비행 중 한 프레임을 계산하는 데 걸리는 시간 |
| `npm run test:real` | 통신을 모두 막고 시작, 일시정지, 계속하기가 되는지 |

`test:ui`는 글자 칸끼리 비교하므로 큰 글자의 빈 여백이나 둥근 공격·방어 버튼의 네모 모서리를 겹침으로 알릴 때가 있습니다. 고치기 전에 `/tmp`에 저장된 화면을 먼저 보세요.

## 알려진 한계

- 자동 검사는 그래픽 장치 없이 돌려서 실제 기기의 프레임 속도는 재지 못했습니다.
- 난이도는 자동 조종으로 맞췄습니다.
- 일본어, 영어, 중국어는 원어민 검토를 거치지 않았습니다. 고칠 곳을 알려 주시면 반갑습니다.
