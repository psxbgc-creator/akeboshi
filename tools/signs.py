import glob,random,colorsys,math
from PIL import ImageChops,Image,ImageDraw,ImageFont,ImageFilter
from fontTools.ttLib import TTFont
from fontTools.merge import Merger
import os
F='../node_modules/@fontsource/'
# woff2 조각에서 글자별로 글꼴을 찾는다
class Fam:
    def __init__(s,pat):
        s.m={}
        for p in glob.glob(F+pat):
            try:t=TTFont(p)
            except Exception:continue
            q='/tmp/f_'+os.path.basename(p)+'.ttf';t.flavor=None;t.save(q)
            for c in t.getBestCmap():s.m.setdefault(c,q)
        s.c={}
    def get(s,ch,sz):
        q=s.m.get(ord(ch))
        if not q:return None
        k=(q,sz)
        if k not in s.c:s.c[k]=ImageFont.truetype(q,sz)
        return s.c[k]
fams=[Fam('dela-gothic-one/files/*400-normal*.woff2'),Fam('reggae-one/files/*400-normal*.woff2'),Fam('rocknroll-one/files/*400-normal*.woff2'),Fam('noto-sans-jp/files/*-900-normal*.woff2'),Fam('zen-antique/files/*400-normal*.woff2')]
S=2048;im=Image.new('RGB',(S,S),(0,0,0));random.seed(11)
def text(d,fam,s,box,col,vert):
    x0,y0,x1,y1=box;w,h=x1-x0,y1-y0;n=len(s)
    sz=int(min(w*.86,h/n*.98) if vert else min(h*.86,w/n*.98));sz=max(sz,8)
    for i,c in enumerate(s):
        f=fam.get(c,sz) or fams[3].get(c,sz)
        if not f:continue
        cx=x0+w/2 if vert else x0+w*(i+.5)/n;cy=y0+h*(i+.5)/n if vert else y0+h/2
        if c=='ー' and vert:
            t=Image.new('L',(sz,sz),0);ImageDraw.Draw(t).text((sz/2,sz/2),c,font=f,fill=255,anchor='mm');t=t.rotate(90);d._image.paste(col,(int(cx-sz/2),int(cy-sz/2)),t);continue
        d.text((cx,cy),c,font=f,fill=col,anchor='mm')
V=['居酒屋とり松','カラオケ歌丸','焼肉大門','くすりの森','麺屋一灯','純喫茶しらかば','寿司海千','占いの館','サウナ湯源','ホテル月光','歯科クリニック','眼鏡のひかり','古書の森田','天ぷら天八','スナック茜','ビリヤード八球','質屋まるふく','美容室リリー','串カツ太郎','英会話スクール','漫画喫茶二十四','鍋処ゆげ','立ち飲み酔月','中華飯店龍宮','靴修理の匠','ダーツバー的','うなぎ川瀬','餃子の満月','ゲームプラザ','カレー印度屋','写真館アサヒ','深夜食堂灯']
Hh=['大江戸ラーメン','東京宝石時計','まんぷく食堂','新都電気館','ドラッグ若葉','カラオケ広場','珈琲と本','ビックリ寿司','銀河劇場','洋菓子みゆき','二十四時間営業','パーラー黄金','青空書房','レコード館','文具の泉','旅の案内所','牛丼一番星','花と緑の店','ゲームセンター','呉服たちばな','古着市場','天然温泉','映画館シネマ座','スポーツの王様','家電まつり','みんなの薬局','とんかつ桂','酒蔵めぐり','たいやき本舗','化粧品サロン','楽器の響','東都銀行']
pal=[((12,10,14),(255,70,60)),((230,40,40),(255,250,240)),((250,240,220),(200,30,30)),((14,16,30),(80,220,255)),((250,205,40),(30,20,20)),((20,90,190),(255,255,255)),((10,14,12),(90,255,150)),((255,250,245),(20,60,160)),((20,10,24),(255,90,210)),((245,120,20),(255,255,255)),((16,12,10),(255,190,90)),((20,130,80),(255,255,240)),((250,245,240),(30,30,34))]
def cell(x,y,w,h,s,vert,i):
    bg,fg=pal[(i*7+3)%len(pal)];t=Image.new('RGB',(w,h),bg);d=ImageDraw.Draw(t);fam=fams[i%5]
    if i%3==0:d.rectangle((5,5,w-6,h-6),outline=fg,width=4)
    elif i%3==1:
        if vert:d.rectangle((0,0,w,w*.9),fill=fg);d.ellipse((w*.2,w*.13,w*.8,w*.73),fill=bg)
        else:d.rectangle((0,h*.84,w,h),fill=fg)
    b=(12,(w*1.0 if i%3==1 else 16),w-12,h-14) if vert else (16,10,w-16,h*(.8 if i%3==1 else .92))
    text(d,fam,s,b,fg,vert)
    if sum(bg)<140: g=t.filter(ImageFilter.GaussianBlur(9));t=ImageChops.add(t,g.point(lambda v:int(v*.8)))
    im.paste(t,(x,y))
for i,s in enumerate(V):cell((i%16)*128,(i//16)*512,128,512,s,True,i)          # 위 1024
for i,s in enumerate(Hh):cell((i%4)*512,1024+(i//4)*96,512,96,s,False,i+5)      # 1024..1792
# 큰 광고판 8장 512x256 -> 1792..2048 (4장), 나머지 영상화면용
ads=[('星を見上げよう','天文台 公開夜'),('夏祭り','七月 神宮前'),('青い海へ','東都フェリー'),('一杯の温もり','山猫珈琲')]
for i,(a,b) in enumerate(ads):
    t=Image.new('RGB',(512,256));d=ImageDraw.Draw(t)
    c0,c1=[((8,14,60),(90,60,170)),((190,30,40),(255,150,40)),((10,90,170),(120,230,240)),((60,30,16),(210,130,60))][i]
    for y in range(256):d.line((0,y,512,y),fill=tuple(int(p+(q-p)*y/255) for p,q in zip(c0,c1)))
    if i==0:
        for _ in range(140):x,y=random.random()*512,random.random()*190;r=random.random()**4*3+.5;d.ellipse((x-r,y-r,x+r,y+r),fill=(255,250,230))
        d.polygon([(0,256),(120,170),(210,215),(330,150),(512,256)],fill=(6,8,24))
    if i==1:
        for k in range(9):
            x=30+k*56;y=40+14*math.sin(k);d.ellipse((x-20,y-24,x+20,y+24),fill=(255,230,150));d.line((x-20,y,x+20,y),fill=(230,120,60),width=2)
    if i==2:
        for k in range(6):
            pts=[(x,150+k*18+9*math.sin(x/34+k*1.3)) for x in range(0,513,8)];d.polygon(pts+[(512,256),(0,256)],fill=(10+k*4,110-k*12,190-k*18))
        d.ellipse((380,24,450,94),fill=(255,250,220))
    if i==3:
        d.ellipse((330,120,480,160),fill=(255,240,220));d.pieslice((330,60,480,230),0,180,fill=(245,235,225));d.ellipse((345,128,465,154),fill=(70,34,16))
        for k in range(3):d.arc((370+k*26,30,400+k*26,110),90,270,fill=(255,235,210),width=5)
    text(d,fams[[4,0,2,4][i]],a,(20,40 if i!=1 else 90,300 if i in(2,3) else 492,150 if i!=1 else 200),(255,255,250),False)
    text(d,fams[3],b,(20,206,260,240),(255,240,210),False);im.paste(t,(i*512,1792))
im.save('../src/assets/signs.webp',quality=84);im.save('/tmp/signs.png');print(os.path.getsize('../src/assets/signs.webp'))
