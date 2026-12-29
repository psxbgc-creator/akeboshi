// 언어: 한국어 문장이 그대로 열쇠다. 뜻을 바꾸면 여기 세 줄도 같이 바꾼다. {0} 은 끼워 넣을 값
export const LANGS = [['ko', '한국어'], ['en', 'English'], ['ja', '日本語'], ['zh', '简体中文']]; const IX = { ja: 0, en: 1, zh: 2 };
const D = {
  // 이름
  '아케보시': ['アケボシ', 'Akeboshi', '曙星'], '아케보시: 새벽의 거인': ['アケボシ 暁の巨人', 'Akeboshi: Giant of Dawn', '曙星：黎明巨人'], 'AKEBOSHI': ['AKEBOSHI', 'GIANT OF DAWN', 'AKEBOSHI'], '새벽의 거인': ['暁の巨人', 'Light of the morning star', '黎明巨人'],
  '가르무스': ['ガルムス', 'Garmus', '加尔姆斯'], '마그마 갑주수': ['溶岩甲獣', 'Magma-Armored Beast', '熔岩铠兽'], '시오라그': ['シオラグ', 'Shiorag', '希奥拉格'], '심해 전광수': ['深海電光獣', 'Deep-Sea Storm Beast', '深海电光兽'], '녹스': ['ノクス', 'Nox', '诺克斯'], '밤의 기사': ['夜の騎士', 'Knight of Night', '暗夜骑士'],
  '관제사 미오': ['管制官 ミオ', 'Mio, Control', '管制员 美绪'], '방재본부장 쿠제': ['防災本部長 久世', 'Director Kuze', '防灾本部长 久世'],
  '신주쿠': ['新宿', 'Shinjuku', '新宿'], '시부야': ['渋谷', 'Shibuya', '涩谷'], '긴자': ['銀座', 'Ginza', '银座'], '해 질 녘': ['夕暮れ', 'Dusk', '黄昏'], '비 오는 밤': ['雨の夜', 'Rainy Night', '雨夜'], '새벽': ['夜明け前', 'Before Dawn', '破晓前'],
  // 대사
  '신주쿠역 지하에서 진동이 올라옵니다. 지진이 아니에요, 뭔가 걸어 올라오고 있어요!': ['新宿駅の地下から振動が上がってきます。地震じゃありません、何かが歩いて上ってきます!', 'Tremors rising from under Shinjuku Station. It’s not an earthquake. Something is walking up!', '新宿站地下传来震动。不是地震，有什么东西正往上走！'],
  '전 구역 대피. 역 앞 광장을 비워라, 지금 당장!': ['全区域、避難開始。駅前広場を空けろ、今すぐだ!', 'Evacuate all sectors. Clear the station plaza, right now!', '全区疏散。清空站前广场，马上！'],
  '저 빛… 새벽별이랑 똑같은 색이에요.': ['あの光…明けの星と同じ色です。', 'That light… it’s the same color as the morning star.', '那道光……和启明星一样的颜色。'],
  '아군이라고 믿어 보자. 이름은 아케보시. 지금부터 그렇게 부른다.': ['味方だと信じよう。名はアケボシ。これよりそう呼ぶ。', 'Let’s trust it’s on our side. From now on, we call it Akeboshi.', '就相信它是友军吧。从现在起，它的名字叫曙星。'],
  '등의 결정이 달아오르면 불을 뿜어요. 땅이 빛나는 쪽에서 벗어나세요!': ['背中の結晶が赤く光ったら火を吐きます。光る地面から離れてください!', 'When the crystals on its back heat up, it breathes fire. Get off the glowing ground!', '背上的结晶发红时它会喷火。快离开发光的地面！'],
  '반응 소멸! 신주쿠가… 아직 서 있어요.': ['反応消滅! 新宿が…まだ立っています。', 'Signal gone! Shinjuku is… still standing.', '反应消失！新宿……还在。'],
  '기뻐하긴 이르다. 시부야 상공에 번개구름이 생겼다.': ['喜ぶのはまだ早い。渋谷上空に雷雲が発生した。', 'Don’t celebrate yet. A thundercloud has formed over Shibuya.', '高兴得太早了。涩谷上空出现了雷云。'],
  '시부야강이 거꾸로 솟아요! 전광판이 전부 저쪽으로 빨려 들어가요!': ['渋谷川が逆流しています! 街頭ビジョンの光が全部吸い込まれていきます!', 'The Shibuya River is surging upward! It’s draining the power from every screen!', '涩谷川倒灌上来了！街上屏幕的光全被它吸走了！'],
  '전기를 먹는 놈이다. 고인 물을 밟지 마라, 아케보시.': ['電気を食う奴だ。水たまりを踏むな、アケボシ。', 'It feeds on electricity. Stay out of the puddles, Akeboshi.', '这家伙以电为食。别踩积水，曙星。'],
  '바닥에 원이 그려지면 벼락이 떨어져요. 계속 움직이세요!': ['地面に円が出たら雷が落ちます。動き続けてください!', 'Circles on the ground mean lightning. Keep moving!', '地上出现圆圈就会落雷。不要停下来！'],
  '비가 그치고 있어요. 이제 끝난 거죠?': ['雨が上がっていきます。これで終わりですよね?', 'The rain is stopping. It’s over now, right?', '雨快停了。这下结束了吧？'],
  '아니. 별빛을 쫓아온 건 짐승만이 아니었어. 긴자다.': ['いや。星の光を追ってきたのは獣だけではなかった。銀座だ。', 'No. Beasts weren’t the only ones chasing the starlight. Ginza.', '不。追着星光来的不只是野兽。在银座。'],
  '새벽별이여. 너를 끄고 이 도시에 끝나지 않는 밤을 두겠다.': ['明けの星よ。貴様を消し、この街に終わらぬ夜をもたらそう。', 'Morning star. I will snuff you out and give this city a night without end.', '启明星啊。我要熄灭你，让这座城市永陷长夜。'],
  '해가 뜨기까지 얼마 안 남았어요. 버텨 주세요!': ['日の出までもう少しです。持ちこたえてください!', 'It’s almost sunrise. Please, hold on!', '离日出不远了。请坚持住！'],
  '놈이 진심이다. 사라지면 등 뒤를 봐라!': ['奴は本気だ。消えたら背後を見ろ!', 'It’s serious now. If it vanishes, watch your back!', '它动真格了。它一消失，就看身后！'],
  '…밝구나.': ['…まぶしいな。', '…So bright.', '……真亮啊。'],
  '아케보시… 하늘을 보세요. 별이 돌아왔어요.': ['アケボシ…空を見てください。星が帰ってきました。', 'Akeboshi… look at the sky. The stars are back.', '曙星……看看天空。星星回来了。'],
  '수고했다. 도쿄의 아침이다.': ['ご苦労だった。東京の朝だ。', 'Well done. It’s morning in Tokyo.', '辛苦了。东京的早晨到了。'],
  '시부야에 새 괴수예요! 화살표를 따라가세요. 늦으면 거리가 다 무너져요!': ['渋谷に新しい怪獣です! 矢印を追ってください。遅れると街が崩れてしまいます!', 'A new kaiju in Shibuya! Follow the arrow. If you’re late, the whole district will fall!', '涩谷出现新怪兽！请跟着箭头走。去晚了街区就全毁了！'],
  '금빛 구슬은 흩어진 별빛이에요. 지나가면 힘이 돌아옵니다.': ['金色の玉は散らばった星の光です。通り抜けると力が戻ります。', 'The golden orbs are scattered starlight. Fly through them to regain strength.', '金色光球是散落的星光。穿过它们就能恢复力量。'],
  '긴자다. 밤의 기사가 거리를 베고 있다. 화살표를 따라 서둘러라!': ['銀座だ。夜の騎士が街を斬っている。矢印を追って急げ!', 'Ginza. The Knight of Night is cutting down the streets. Follow the arrow, and hurry!', '在银座。暗夜骑士正在斩毁街道。跟着箭头，快！'],
  '도쿄 타워가 보이면 절반이에요. 하늘이 밝아 와요.': ['東京タワーが見えたら半分です。空が明るくなってきました。', 'When you see Tokyo Tower, you’re halfway. The sky is getting lighter.', '看到东京塔就到一半了。天快亮了。'],
  '시부야가 무너졌다': ['渋谷が崩壊した', 'Shibuya Has Fallen', '涩谷沦陷'], '긴자가 무너졌다': ['銀座が崩壊した', 'Ginza Has Fallen', '银座沦陷'],
  // 불러오기·안내
  '도쿄 지도를 펼치는 중': ['東京の地図を広げています', 'Unfolding the map of Tokyo', '正在展开东京地图'], '거인과 괴수를 깨우는 중': ['巨人と怪獣を起こしています', 'Waking the giant and the kaiju', '正在唤醒巨人和怪兽'], '건물을 세우는 중': ['ビルを建てています', 'Raising the buildings', '正在建造楼房'], '불을 켜는 중': ['明かりをつけています', 'Turning on the lights', '正在点亮灯光'],
  '이 기기에서는 3D 화면(WebGL2)을 열 수 없습니다': ['この端末では3D画面(WebGL2)を表示できません', 'This device can’t open the 3D view (WebGL2)', '此设备无法打开3D画面（WebGL2）'],
  '휴대폰을 가로로 돌려 주세요.': ['スマートフォンを横向きにしてください。', 'Please turn your phone sideways.', '请将手机横过来。'], '도쿄가 넓게 보여야 합니다.': ['東京を広く見渡すためです。', 'Tokyo needs a wide view.', '这样才能看清整个东京。'], '전체 화면으로 보기': ['全画面で見る', 'Go full screen', '全屏显示'],
  '이 앱에서는 전체 화면이 막혀 있습니다. 크롬 같은 브라우저에서 열면 됩니다.': ['このアプリでは全画面にできません。Chromeなどのブラウザーで開いてください。', 'Full screen is blocked in this app. Open the game in a browser such as Chrome.', '此应用不支持全屏。请用Chrome等浏览器打开。'], '여기서는 전체 화면이 막혀 있습니다. 게임을 새 탭에서 열어 주세요.': ['ここでは全画面にできません。ゲームを新しいタブで開いてください。', 'Full screen is blocked here. Open the game in a new tab.', '此处无法全屏。请在新标签页中打开游戏。'],
  // 싸움 화면
  '건너뛰기': ['スキップ', 'Skip', '跳过'], '도시 피해': ['街の被害', 'City damage', '城市损毁'], '연속 타격': ['連続ヒット', 'hits', '连击'], '일시정지': ['一時停止', 'Pause', '暂停'], '전체 화면': ['全画面', 'Full screen', '全屏'],
  '공격': ['攻撃', 'Attack', '攻击'], '강타': ['強打', 'Heavy', '重击'], '회피': ['回避', 'Dodge', '闪避'], '방어': ['防御', 'Guard', '防御'], '던지기': ['投げ', 'Throw', '投掷'], '광선': ['光線', 'Beam', '光线'],
  '격파': ['撃破', 'DEFEATED', '击破'], '받아치기!': ['カウンター!', 'Parry!', '反击！'], '밤이 깊어진다': ['夜が深まる', 'The Night Deepens', '夜色渐深'], '{0} 방어 성공': ['{0} 防衛成功', '{0} Saved', '{0}保卫成功'], '{0} 방면': ['{0}方面', 'To {0}', '前往{0}'], '{0} 도착': ['{0} 到着', 'Arrived: {0}', '抵达{0}'],
  '{0} 파괴 {1}%': ['{0} 崩壊 {1}%', '{0} lost {1}%', '{0} 损毁 {1}%'], '무너지기까지 {0}초': ['残り {0}秒', '{0}s left', '剩余 {0}秒'],
  '왼쪽을 끌어 괴수에게 다가가 공격 단추를 누르세요': ['左側をドラッグして近づき、攻撃ボタンを押しましょう', 'Drag the left side to move in, then tap Attack', '拖动左侧靠近怪兽，再按攻击键'], 'WASD로 다가가 J로 공격하세요': ['WASDで近づき、Jで攻撃しましょう', 'Move in with WASD and attack with J', '用WASD靠近，按J攻击'],
  '땅이 빛나면 회피 단추로 빠져나오세요': ['地面が光ったら回避ボタンで抜け出しましょう', 'When the ground glows, tap Dodge to get out', '地面发光时按闪避键脱身'], '땅이 빛나면 Space로 빠져나오세요': ['地面が光ったらSpaceで抜け出しましょう', 'When the ground glows, press Space to get out', '地面发光时按Space脱身'],
  '방어 단추를 맞는 순간 누르면 받아칩니다': ['当たる瞬間に防御ボタンでカウンター', 'Tap Guard just as a hit lands to parry', '受击瞬间按防御键可反击'], 'L로 방어하고, 맞는 순간 누르면 받아칩니다': ['Lで防御。当たる瞬間に押すとカウンター', 'Guard with L. Press it just as a hit lands to parry', '按L防御，受击瞬间按下可反击'],
  '별빛이 가득 찼습니다. 광선 단추를 누르세요': ['星の光が満ちました。光線ボタンを押しましょう', 'Starlight is full. Tap Beam!', '星光已满。请按光线键'], '별빛이 가득 찼습니다. I로 광선을 쏘세요': ['星の光が満ちました。Iで光線を撃ちましょう', 'Starlight is full. Fire the beam with I!', '星光已满。按I发射光线'],
  '왼쪽을 끌어 화살표 쪽으로 날아가세요. 회피 단추로 가속': ['左側をドラッグして矢印へ。回避ボタンで加速', 'Drag left to fly to the arrow. Dodge to boost', '拖动左侧飞向箭头。闪避键加速'], 'WASD로 화살표 쪽으로 날아가세요. Space로 가속': ['WASDで矢印の方へ飛びましょう。Spaceで加速', 'Fly toward the arrow with WASD. Space to boost', '用WASD飞向箭头。按Space加速'],
  '별빛이 아직 모자랍니다. 공격과 받아치기로 모으세요': ['星の光が足りません。攻撃とカウンターで集めましょう', 'Not enough starlight. Attack and parry to gather it', '星光不足。用攻击和反击来积攒'], '괴수가 비틀거릴 때 가까이에서 던질 수 있습니다': ['怪獣がよろめいた時、近くで投げられます', 'Get close and throw a kaiju when it staggers', '怪兽踉跄时可靠近将其投出'],
  '비틀거립니다! 던지기 단추': ['よろめいた! 投げボタン', 'It’s staggering! Tap Throw', '它踉跄了！按投掷键'], '비틀거립니다! U로 들어 던지세요': ['よろめいた! Uで持ち上げて投げよう', 'It’s staggering! Press U to throw it', '它踉跄了！按U举起投出'], '방향을 정하고 한 번 더 누르면 던집니다': ['方向を決めてもう一度押すと投げます', 'Choose a direction and press again to throw', '选好方向再按一次即可投出'],
  // 타이틀·창
  '해가 지는 신주쿠에서 새벽의 긴자까지.': ['夕暮れの新宿から、夜明けの銀座まで。', 'From Shinjuku at dusk to Ginza at dawn.', '从黄昏的新宿，到黎明的银座。'], '도쿄 한복판에 내려온 빛의 거인이 되어 괴수를 막아 내세요.': ['東京の真ん中に降り立った光の巨人となり、怪獣を食い止めてください。', 'Become the giant of light in the heart of Tokyo and stop the kaiju.', '化身降临东京中心的光之巨人，挡住怪兽。'],
  '처음부터': ['はじめから', 'New Game', '新游戏'], '이어하기': ['つづきから', 'Continue', '继续游戏'], '조작 방법': ['操作方法', 'Controls', '操作说明'], '설정': ['設定', 'Settings', '设置'], '지도 © OpenStreetMap contributors (ODbL)': ['地図 © OpenStreetMap contributors (ODbL)', 'Map © OpenStreetMap contributors (ODbL)', '地图 © OpenStreetMap contributors (ODbL)'], '건물 일부 Microsoft (ODbL), Shi et al. (CC BY 4.0)': ['一部の建物 Microsoft (ODbL), Shi et al. (CC BY 4.0)', 'Some buildings Microsoft (ODbL), Shi et al. (CC BY 4.0)', '部分建筑 Microsoft (ODbL), Shi et al. (CC BY 4.0)'], '동작 자료 mocap.cs.cmu.edu (NSF EIA-0196217)': ['モーション mocap.cs.cmu.edu (NSF EIA-0196217)', 'Motion data mocap.cs.cmu.edu (NSF EIA-0196217)', '动作数据 mocap.cs.cmu.edu (NSF EIA-0196217)'],
  '왼쪽': ['左側', 'Left', '左侧'], '화면 왼쪽을 끌어 이동': ['画面の左側をドラッグして移動', 'Drag the left side to move', '拖动屏幕左侧移动'], '이동 (방향키도 가능)': ['移動 (矢印キーも可)', 'Move (arrow keys work too)', '移动（也可用方向键）'],
  '빛 주먹과 발차기 (4번까지 이어짐)': ['光の拳と蹴り (4回まで連続)', 'Punches and kicks (up to 4 hits)', '光之拳脚（最多4连）'], '강타. 공격 뒤에 누르면 올려치기': ['強打。攻撃のあとに押すと打ち上げ', 'Heavy hit. After an attack: uppercut', '重击。攻击后按下为上勾'], '강타. J 뒤에 누르면 올려치기': ['強打。Jのあとに押すと打ち上げ', 'Heavy hit. After J: uppercut', '重击。J之后按下为上勾'], '방어. 맞는 순간 누르면 받아치기': ['防御。当たる瞬間に押すとカウンター', 'Guard. Time it right to parry', '防御。受击瞬间按下为反击'], '빠르게 피하기': ['素早く回避', 'Quick dodge', '快速闪避'], '비틀거리는 괴수를 들어 던지기': ['よろめいた怪獣を持ち上げて投げる', 'Lift and throw a staggering kaiju', '举起踉跄的怪兽投出'], '별빛이 가득 차면 새벽빛 광선': ['星の光が満ちたら暁の光線', 'Dawn beam when starlight is full', '星光满时发射黎明光线'],
  '땅이 빛나는 자리는 곧 공격이 떨어지는 곳입니다. 낮은 건물은 밟으면 무너지고, 고층 빌딩은 길을 막습니다. 도시 피해가 적을수록 평가가 높습니다.': ['地面が光る場所には、すぐに攻撃が来ます。低い建物は踏むと崩れ、高層ビルは道をふさぎます。街の被害が少ないほど評価が上がります。', 'Glowing ground is where an attack will land. Low buildings crumble underfoot, and towers block your way. Less city damage means a better rank.', '地面发光处即将遭到攻击。低矮建筑一踩就塌，高楼会挡住去路。城市损毁越少，评价越高。'], '알겠습니다': ['わかりました', 'Got it', '知道了'],
  '난이도': ['難易度', 'Difficulty', '难度'], '쉬움': ['簡単', 'Easy', '简单'], '보통': ['普通', 'Normal', '普通'], '어려움': ['難しい', 'Hard', '困难'], '그래픽': ['画質', 'Graphics', '画质'], '고품질': ['高画質', 'High', '高'], '저사양': ['軽量', 'Low', '低'], '흔들림': ['揺れ', 'Shake', '震动'], '약하게': ['弱め', 'Low', '较弱'], '끄기': ['オフ', 'Off', '关闭'], '효과음': ['効果音', 'Sound', '音效'], '음악': ['音楽', 'Music', '音乐'], '언어': ['言語', 'Language', '语言'], '그래픽을 바꾸면 처음 화면에서 다시 시작합니다.': ['画質を変えると、タイトル画面から始まります。', 'Changing graphics restarts from the title screen.', '更改画质后会回到标题画面重新开始。'], '닫기': ['閉じる', 'Close', '关闭'],
  '계속하기': ['続ける', 'Resume', '继续'], '이 장면 다시': ['この場面をやり直す', 'Retry scene', '重试本场景'], '처음 화면으로': ['タイトルへ', 'Title screen', '返回标题'],
  '빛이 꺼졌다': ['光が消えた', 'The Light Went Out', '光芒熄灭'], '새벽별은 아직 떠 있습니다. 체력을 모두 채우고 이 싸움을 다시 시작합니다.': ['明けの星はまだ輝いています。体力を全回復して、この戦いをやり直します。', 'The morning star is still up. Restart this fight with full health.', '启明星仍在天上。体力全满，重新开始这场战斗。'], '다시 일어서기': ['もう一度立ち上がる', 'Rise again', '再次站起'],
  '도착하기 전에 거리가 모두 부서졌습니다. 화살표를 놓치지 말고, 금빛 구슬과 가속으로 더 빨리 날아가 보세요.': ['到着する前に街が壊れてしまいました。矢印を見失わず、金色の玉と加速でもっと速く飛びましょう。', 'The district was destroyed before you arrived. Keep to the arrow, and use the golden orbs and boost to fly faster.', '赶到之前街区已全部被毁。请跟紧箭头，利用金色光球和加速飞得更快。'], '다시 날아가기': ['もう一度飛ぶ', 'Fly again', '再次起飞'],
  // 결과
  '도쿄의 아침': ['東京の朝', 'Morning in Tokyo', '东京的早晨'], '무너진 건물': ['崩れた建物', 'Buildings lost', '倒塌建筑'], '싸운 시간': ['戦闘時間', 'Battle time', '战斗时间'], '받은 피해': ['受けたダメージ', 'Damage taken', '承受伤害'], '최고 연속 타격': ['最大連続ヒット', 'Best combo', '最高连击'], '받아치기': ['カウンター', 'Parries', '反击'], '던진 횟수': ['投げた回数', 'Throws', '投掷次数'], '{0}채': ['{0}棟', '{0}', '{0}栋'], '{0}분 {1}초': ['{0}分{1}秒', '{0}m {1}s', '{0}分{1}秒'], '{0}번': ['{0}回', '{0}', '{0}次'], '다시 하기': ['もう一度遊ぶ', 'Play again', '再玩一次'],
  '거인이 떠난 자리에 도시가 거의 그대로 남았습니다.': ['巨人が去ったあと、街はほとんどそのまま残りました。', 'The giant is gone, and the city stands almost untouched.', '巨人离去之后，城市几乎完好无损。'], '사람들이 무너진 골목에 나와 새벽별을 올려다봅니다.': ['人々は崩れた路地に出て、明けの星を見上げています。', 'People step out into the broken streets and look up at the morning star.', '人们走进残破的街巷，仰望启明星。'], '복구에는 시간이 걸리겠지만, 모두 살아서 아침을 맞았습니다.': ['復旧には時間がかかりますが、みんな生きて朝を迎えました。', 'Rebuilding will take time, but everyone lived to see the morning.', '重建需要时间，但所有人都活着迎来了早晨。'],
};
const has = (v) => LANGS.some((l) => l[0] === v); let L = 'ko'; export const lang = () => L; export const miss = new Set();
export function pick(saved) { const q = /[?&]lang=(\w\w)/.exec(location.search)?.[1]; if (has(q)) return q; if (has(saved)) return saved; for (const n of navigator.languages || [navigator.language || 'ko']) { const c = n.slice(0, 2).toLowerCase(); if (has(c)) return c; } return 'en'; }
const one = (k) => { const d = D[k]; if (L === 'ko') return k; if (!d) { if (/[가-힣]/.test(k)) miss.add(k); return k; } return L === 'ja' ? d[0].replace(/!/g, '！').replace(/\?/g, '？') : d[IX[L]]; };
export function tr(k, ...v) { if (Array.isArray(k)) return tr(...k); return one(k).replace(/\{(\d)\}/g, (_, i) => (typeof v[i] === 'string' ? one(v[i]) : v[i])); }
export function put(e, k) { e._k = k; e.textContent = tr(k); } // 언어를 바꾸면 apply 가 다시 써 준다
export const readSec = (k) => tr(k).length * { ko: .075, en: .046, ja: .085, zh: .12 }[L]; // 읽는 시간
export function apply(l, root) { if (l) L = l; const d = document.documentElement; d.lang = L === 'zh' ? 'zh-Hans' : L; d.dataset.l = L; document.title = tr('아케보시: 새벽의 거인'); if (!root) return;
  for (const e of root.querySelectorAll('*')) { const a = e._a ||= e.getAttribute('aria-label') || ' '; if (a !== ' ') e.setAttribute('aria-label', tr(a)); if (e._k) { e.textContent = tr(e._k); continue; } for (const n of e.childNodes) if (n.nodeType === 3) { const k = n._k ??= n.data; const t = k.trim(); if (D[t]) n.data = k.replace(t, () => tr(t)); } } }
