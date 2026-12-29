# アケボシ (曙星)

**光の巨人が、実際の地図から作った東京を守ります。HTMLファイル1つで動くブラウザゲームです。**

[プレイ](https://akeboshi.neonprecinct.com) · [English](README.md) · [한국어](README.ko.md)

夕暮れの新宿、雨の夜の渋谷、夜明けの銀座で3体の巨大怪獣と戦います。道路、建物の輪郭、多くの建物の高さは公開地図データ(建物約7万7千棟)によるものです。建物は攻撃を受けた場所に穴が開き、やがて崩れます。

- three.js (WebGL2) 製。プレイ中の通信はありません。
- 韓国語、日本語、英語、中国語(簡体字)に対応しています。

## 実行方法

Node.js 20以上が必要です。

```sh
npm install
npm run build      # dist/index.html ができます
npx http-server dist
```

## 街や怪獣を作る

[制作方法(英語)](docs/MAKING.md) と [街と怪獣の追加方法(英語)](docs/ADD_CITY_AND_MONSTER.md) をご覧ください。

## ライセンス

コードは [MIT](LICENSE)、キャラクター・会話画像・物語・看板画像は [CC BY-NC 4.0](LICENSE-ASSETS.md)(出典表示・非営利)、地図データは [ODbL 1.0](LICENSE-DATA.md) です。その他は [CREDITS](CREDITS.md) をご覧ください。

地図データ © OpenStreetMap contributors, Microsoft, Shi et al. (CC BY 4.0)、Overture Maps Foundation 提供。

建物の外壁や看板は架空のもので、実在の店舗の外観ではありません。
