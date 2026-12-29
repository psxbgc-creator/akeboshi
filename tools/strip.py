import sys,numpy as np;from PIL import Image,ImageDraw;sys.path.insert(0,'.');from bvh import *
def strip(name,t0=None,t1=None,n=20,W=95,H=120):
    b=load(f'../mocap/{name}.bvh',4);G,X=fk(b);T=len(X)*b['dt'];t0=t0 or 0;t1=t1 or T
    im=Image.new('RGB',(W*n,H*2),(20,22,28));d=ImageDraw.Draw(im)
    for k in range(n):
        t=t0+(t1-t0)*k/(n-1);f=min(len(X)-1,int(t/b['dt']));x=X[f]-[X[f][0,0],0,X[f][0,2]]
        fw=G[f,0]@[0,0,1.];a=np.arctan2(fw[0],fw[2])
        for v in(0,1):
            c,s=np.cos(-a),np.sin(-a);r=np.stack([x[:,0]*c+x[:,2]*s,x[:,1],-x[:,0]*s+x[:,2]*c],1)
            u=r[:,2] if v==0 else r[:,0]
            for j,p in enumerate(b['par']):
                if p<0:continue
                nm=b['names'][j];col=(255,140,90) if nm.startswith('Left') or nm[0]=='L' and nm!='LowerBack' else(110,190,255) if nm.startswith('R') else(230,230,230)
                q=lambda i:(W*k+W/2+u[i]*3.6,H*(v+1)-6-r[i,1]*3.6)
                d.line([q(p),q(j)],fill=col,width=2)
        d.text((W*k+2,1),f'{t:.1f}',fill=(255,255,120))
    d.text((2,H),name,fill=(120,255,160));return im
if __name__=='__main__':
    out=sys.argv[1];ims=[]
    for a in sys.argv[2:]:
        p=a.split(':');ims.append(strip(p[0],*(float(x) for x in p[1:3])))
    im=Image.new('RGB',(ims[0].width,sum(i.height for i in ims)));y=0
    for i in ims:im.paste(i,(0,y));y+=i.height
    im.save(out)
