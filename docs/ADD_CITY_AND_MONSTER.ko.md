# 도시와 괴수 추가하기

## 3대 규칙

다른 무엇보다 먼저 지킵니다. 하나라도 어긋나면 남에게 보여 주기 전에 고칩니다.

### 1. 도형처럼 보이는 물체 금지
네모, 원뿔, 원기둥을 그대로 물체 대신 두지 않습니다. 한 가지 색만 칠한 도형도 안 됩니다. 만들기 전에 실물에서 눈에 띄는 특징 두세 가지를 적고 그것을 만듭니다. 상자 모양은 실물이 정말 상자일 때만 쓰고, 그때도 이음새나 문, 결이 있어야 합니다.

### 2. 뚫고 지나가거나 파묻히는 것 금지
몸, 팔, 꼬리, 잔해, 차, 그림판이 건물이나 땅이나 서로의 속으로 들어가면 안 됩니다. 공중에 떠 있는 것도 안 됩니다. **거인이 건물 속에 서 있는 것이 이 게임에서 가장 흔한 실수**이니 매번 확인하세요.

- **시작 위치:** `src/story.js`의 `hero`, `kai`, `street`, `crowd`는 광장이나 넓은 길 같은 빈 땅에 둡니다. 몸 반지름(`KINDS`의 `r`)보다 넓게 비어 있어야 합니다.
- **걷기:** `src/game.js`의 `move()`가 몸통을 처리합니다. 30m보다 낮은 건물은 닿으면 무너지고, 70m보다 낮으면 잠깐 버티다 무너지고, 더 높으면 몸을 밖으로 밀어냅니다. 땅 위의 이동은 모두 이 함수를 거치게 하고 `x`, `z`를 직접 바꾸지 마세요.
- **팔, 꼬리, 머리, 무기:** `touch()`가 모든 뼈를 검사합니다. 52m보다 낮은 건물은 무너지고, 더 높은 건물은 상하면서 몸을 밖으로 밀어냅니다. 무기에는 뼈가 없으니, 녹스의 칼을 다루는 `blade()`처럼 검사할 점을 따로 주세요.
- **연출 장면:** `touch()`는 등장과 연출 중에도 돌지만, 구역 사이를 나는 동안과 60m보다 높이 있을 때(던져졌을 때 제외)는 꺼집니다. `src/main.js`의 `enterKaiju()`처럼 `DS.blast()`로 자리를 먼저 비우거나 빈 곳을 고르세요.
- **차와 전철:** 건물을 지나는 차로는 쓰지 않고, 사람은 벽을 돌아가고, 선로 위의 역 건물에는 터널 입구나 승강장 지붕을 둡니다. 새 도시에서는 역 둘레를 꼭 가까이 보세요.
- **재 보기:** `npm run test:clip`을 돌립니다. 아케보시에서는 히어로, 가르무스, 차가 0%, 전철과 사람과 시오라그가 1% 미만이고, 녹스는 칼 때문에 1% 안팎입니다.
- **거인끼리:** `separate()`가 `r`을 보고 떼어 놓습니다. `r`을 실제 몸 너비에 맞추세요.
- **눈으로 보기:** 시작할 때, 고층 건물에 붙었을 때, 공격마다 팔을 끝까지 뻗었을 때, 착지할 때, 쓰러질 때 화면을 찍어 직접 봅니다. 검사 결과가 0건이라는 것만으로는 부족합니다.

### 3. 화면 크기와 언어를 바꿔도 멀쩡하게
휴대폰과 PC의 가로 화면, 네 언어 모두에서 글자가 칸을 벗어나거나 버튼이 겹치면 안 됩니다. 세로 화면에는 기기를 돌리라는 안내가 나옵니다. 칸은 글에 맞춰 늘어나게 하고, 가장 긴 언어로 먼저 시험합니다. 넘치면 글자 크기보다 문장을 먼저 줄입니다. `npm run test:ui`로 확인합니다.

## 새 도시

1. **지역:** `tools/fetch_overture.py`의 `B`(서, 남, 동, 북)와 `REL`을 바꿉니다. Overture는 지난 릴리스를 지우므로 현재 릴리스를 쓰세요. 그다음 `tools/` 안에서 실행합니다.
   ```sh
   python fetch_overture.py building theme=buildings/type=building id,geometry,height,num_floors,subtype,class,names,roof_shape,sources
   python fetch_overture.py part     theme=buildings/type=building_part id,geometry,height,min_height,num_floors,building_id
   python fetch_overture.py segment  theme=transportation/type=segment id,geometry,subtype,class,subclass,names,width_rules,level_rules,road_flags,rail_flags
   python fetch_overture.py landuse  theme=base/type=land_use id,geometry,subtype,class,names
   python fetch_overture.py land     theme=base/type=land id,geometry,subtype,class
   python fetch_overture.py water    theme=base/type=water id,geometry,subtype,class,names
   ```
   넓이는 가로 7.8km, 세로 5.8km 안팎으로 하세요. 게임의 격자가 그 크기입니다.
2. **도시:** `tools/build_city.py`에서 중심 `LON, LAT`, 그 위도의 미터 환산값 `KX, KZ`, 구역 중심 `C`, 구역의 크기와 번화한 정도 `CR`, 랜드마크 `LM`을 바꾸고 실행합니다. 구역의 미터 좌표는 `data/places.json`에 적힙니다.
3. **이야기:** `src/story.js`에 장소, 시간대, 위치, 대사를 넣습니다. 시간대별 분위기는 `src/env.js`에 있습니다. `src/main.js`의 `campaign()`은 세 장면을 기준으로 하니, 더 늘리면 그 숫자도 바꿉니다.
4. **글:** 새 한국어 문장을 `src/i18n.js`에 세 언어 번역과 함께 넣고 `npm run build:assets`를 실행합니다.
5. **출처:** 건물 데이터의 `sources` 칸을 확인해 `CREDITS.md`를 고칩니다. 나라마다 출처가 다릅니다.

## 새 괴수

1. **몸:** `tools/sculpt_kaiju.py`에 `garmus`처럼 함수를 하나 쓰고 실행한 뒤 `pack_char.py`를 돌립니다. 미리보기 그림은 `/tmp/<이름>.jpg`에 나옵니다(macOS, Linux 기준).
2. **불러오기:** `src/main.js`에서 새 `.bin`을 불러와 `initGame`에 넘깁니다.
3. **행동:** `src/game.js`의 `KINDS`에 키 `h`, 반지름 `r`, 체력, 속도, 공격을 적습니다. 일부 효과는 괴수 이름으로 고르니 `'nox'`를 검색해 자리를 확인하세요.
4. **동작:** 새 사람 동작을 쓰려면 BVH 파일을 `mocap/`에 넣고 `tools/pack_clips.py`에 한 줄을 더합니다. `python strip.py out.jpg 14_02:5:7`은 알맞은 순간을 찾도록 동작을 띠 그림으로 그려 줍니다.
5. **이야기와 글:** 도시와 같습니다.

캐릭터는 직접 만든 것이어야 합니다. 기존 히어로, 괴수, 배우, 상표를 베끼지 마세요.

## 풀 리퀘스트를 보내기 전에

- [ ] 규칙 1: 새 물체마다 가까이 찍은 그림
- [ ] 규칙 2: `npm run test:clip` 결과와, 위에 적은 순간들의 그림, 건물 속에 든 것 없음
- [ ] 규칙 3: 손댄 언어마다 `npm run test:ui` 결과
- [ ] `npm run test:full`이 결말까지 감
- [ ] 출처 갱신
