# Credits

## Map data

Extracted from [Overture Maps](https://overturemaps.org) release 2026-12-16.0. Area: longitude 139.688 to 139.776, latitude 35.648 to 35.702.

| Source | Used for | Licence |
|---|---|---|
| © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) | roads, railways, land, water and 76,093 building records | ODbL 1.0 |
| Microsoft ML Buildings | 542 building records | ODbL 1.0 |
| Qian Shi, Jiajun Zhu, Zhengyu Liu, Haonan Guo, Mengxi Liu, Zihong Liu, Xiaoping Liu, *A first high-quality vector data of buildings in East Asian countries based on a comprehensive large-scale mapping framework*, [doi:10.5281/zenodo.8174931](https://doi.org/10.5281/zenodo.8174931) | 1,046 building records | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

**Changes made:** cropped to the area, projected to metres, simplified outlines, missing building heights estimated, building types and road widths assigned. See `tools/build_city.py`. [Overture's attribution page](https://docs.overturemaps.org/attribution) lists every upstream source.

## Motion capture

Carnegie Mellon University Graphics Lab Motion Capture Database, [mocap.cs.cmu.edu](http://mocap.cs.cmu.edu), created with funding from NSF EIA-0196217. CMU states that the data "may be copied, modified, or redistributed without permission". BVH conversion by Bruce Hahne (cgspeed.com), who adds no further restrictions. The files are in `mocap/`. Please do not sell the motion files themselves.

## Fonts (SIL Open Font License 1.1)

| Font | Copyright |
|---|---|
| Black Han Sans | 2015 The Black Han Sans Project Authors |
| IBM Plex Sans KR, IBM Plex Sans JP | 2017, 2018 IBM Corp., Reserved Font Name "Plex" |
| Dela Gothic One | 2020 The Dela Gothic Project Authors |
| Noto Sans SC, Noto Sans JP | 2014-2021 Adobe, Reserved Font Name "Source" |
| ZCOOL QingKe HuangYou | 2018 The ZCOOL QingKe HuangYou Project Authors |
| Reggae One, RocknRoll One, Zen Antique (drawn into the shop signs) | 2020 and 2021, their Project Authors |

Licence texts are in `licenses/`. `src/assets/fonts.js` holds subsets with only the characters the game uses. They stay under the OFL.

## Portraits

The pictures in `portraits/` were generated with an OpenAI image tool. They do not show real people.

## Software

[three.js](https://threejs.org) © 2010-2024 three.js authors, MIT.
