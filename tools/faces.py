# portraits/*.png → src/assets/faces.js (480px webp). 이름_v002 처럼 판이 여럿이면 가장 높은 판
import glob,os,re,io,base64
from PIL import Image
best={}
for p in glob.glob('portraits/*'):
    m=re.match(r'((?:mio|kuze|nox)_[a-z]+)(?:_v(\d+))?\.(png|webp|jpe?g)$',os.path.basename(p),re.I)
    if m:
        k=m[1].lower();v=int(m[2] or 1)
        if k not in best or best[k][0]<v:best[k]=(v,p)
out='export default {\n'
for k,(v,p) in sorted(best.items()):
    im=Image.open(p).convert('RGB');s=min(im.size);im=im.crop(((im.width-s)//2,(im.height-s)//2,(im.width+s)//2,(im.height+s)//2)).resize((480,480),Image.LANCZOS)
    b=io.BytesIO();im.save(b,'webp',quality=84,method=6);out+="  %s: 'data:image/webp;base64,%s',\n"%(k,base64.b64encode(b.getvalue()).decode())
open('src/assets/faces.js','w').write(out+'};\n');print('사진',len(best),'장',round(len(out)/1e3),'KB',' '.join(best))
