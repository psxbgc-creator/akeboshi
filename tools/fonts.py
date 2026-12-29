# 화면에 쓰는 글자만 남긴 글꼴 → src/assets/fonts.js
import glob,base64,io,re,os
from fontTools.ttLib import TTFont
from fontTools import subset
src=''.join(open(f,encoding='utf8').read() for f in ['src/story.js','src/ui.js','src/game.js','src/main.js','src/index.html','src/i18n.js'])
ch=set(src)|set(map(chr,range(32,127)))|set('曙星光巨人新宿渋谷銀座東京·…—’‘“”%')
H=set(c for c in ch if '\uac00'<=c<='\ud7a3');J=set(c for c in ch if '\u3000'<=c<='\u9fff' or '\uff00'<=c<='\uffef');L=set(c for c in ch if ord(c)<0x2100)
out=''
def add(fam,pat,want,weight):
    global out
    left=set(want)
    for p in sorted(glob.glob(pat)):
        f=TTFont(p);cm=set(map(chr,f.getBestCmap()))&left
        if all(c.isspace() for c in cm):continue
        if not cm:continue
        left-=cm;o=subset.Options();o.flavor='woff2';o.layout_features=['kern'];o.hinting=False;o.notdef_outline=True;s=subset.Subsetter(o);s.populate(unicodes=[ord(c) for c in cm]);s.subset(f);b=io.BytesIO();f.flavor='woff2';f.save(b)
        r=','.join('U+%X'%ord(c) for c in sorted(cm));out+="@font-face{font-family:'%s';font-weight:%d;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}\n"%(fam,weight,base64.b64encode(b.getvalue()).decode(),r)
    miss=[c for c in left if not c.isspace()];print(fam,'없는 글자',''.join(miss)[:60])
B='node_modules/@fontsource/'
# 언어별로 그 언어 글에 나오는 글자만 (ja, en, zh 순서의 표를 node 로 읽는다)
import subprocess,json
tab=json.loads(subprocess.check_output(['node','-e',"const s=require('fs').readFileSync('src/i18n.js','utf8');const m=s.slice(s.indexOf('const D = {')+10,s.indexOf('\\n};')+2);console.log(JSON.stringify(Object.values(eval('('+m+')'))))"]))
JA=set(''.join(r[0] for r in tab)+'日本語！？')|L;ZH=set(''.join(r[2] for r in tab)+'简体中文')|L;EX=set('’“”…—©')
from fontTools.varLib import instancer
for w in (600,900):
    if not os.path.exists('fonts/NotoSansSC-%d.ttf'%w):
        v=TTFont('fonts/NotoSansSC.ttf');instancer.instantiateVariableFont(v,{'wght':w}).save('fonts/NotoSansSC-%d.ttf'%w)
add('Gasoek',B+'black-han-sans/files/*400*.woff2',H|L|EX,400);add('Plex',B+'ibm-plex-sans-kr/files/*-600-*.woff2',H|L|EX,600)
add('Dela','fonts/DelaGothicOne-Regular.ttf',JA|EX,400);add('PlexJ','fonts/IBMPlexSansJP-SemiBold.ttf',JA|EX,600);add('QK','fonts/ZCOOLQingKeHuangYou-Regular.ttf',set(''.join(r[2] for r in tab[:16]))|L,400);add('SCB','fonts/NotoSansSC-900.ttf',ZH|EX,400);add('NotoSC','fonts/NotoSansSC-600.ttf',ZH|EX,600)
open('src/assets/fonts.js','w').write('export default `'+out+'`;\n');print(len(out)/1e3,'KB')
