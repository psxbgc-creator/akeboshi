import numpy as np
from skimage.measure import marching_cubes
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
A=lambda *v:np.array(v,float)
def rot(e): # 도 단위 xyz
    x,y,z=np.radians(e);c,s=np.cos,np.sin
    return np.array([[1,0,0],[0,c(x),-s(x)],[0,s(x),c(x)]]).T.T@np.eye(3) if False else (np.array([[c(z),-s(z),0],[s(z),c(z),0],[0,0,1]])@np.array([[c(y),0,s(y)],[0,1,0],[-s(y),0,c(y)]])@np.array([[1,0,0],[0,c(x),-s(x)],[0,s(x),c(x)]]))
class Grid:
    def __init__(s,lo,hi,h):
        s.lo=A(*lo);s.h=h;s.n=np.ceil((A(*hi)-s.lo)/h).astype(int)+1;s.d=np.full(s.n,.5,np.float32)
        s.ax=[s.lo[i]+np.arange(s.n[i])*h for i in range(3)]
    def _loc(s,a,b,pad):
        i0=np.maximum(0,((np.minimum(a,b)-pad-s.lo)/s.h).astype(int));i1=np.minimum(s.n,((np.maximum(a,b)+pad-s.lo)/s.h).astype(int)+2)
        if (i1<=i0).any():return None
        sl=tuple(slice(p,q) for p,q in zip(i0,i1));P=np.stack(np.meshgrid(*[s.ax[i][sl[i]] for i in range(3)],indexing='ij'),-1).astype(np.float32);return sl,P
    def _mix(s,sl,d,k,op):
        o=s.d[sl]
        if op=='+':
            if k<=0:s.d[sl]=np.minimum(o,d)
            else:h=np.maximum(k-np.abs(o-d),0)/k;s.d[sl]=np.minimum(o,d)-h*h*k*.25
        elif op=='-':
            d=-d
            if k<=0:s.d[sl]=np.maximum(o,d)
            else:h=np.maximum(k-np.abs(o-d),0)/k;s.d[sl]=np.maximum(o,d)+h*h*k*.25
    # 굵기가 변하는 캡슐. flat: 단면을 눌러 납작하게 (축, 비율)
    def cone(s,a,b,ra,rb,k=.03,op='+',flat=None):
        a,b=A(*a),A(*b);R=max(ra,rb)*(1 if flat is None else max(1,1/flat[1]));q=s._loc(a,b,R+k+.03)
        if q is None:return
        sl,P=q;ab=b-a;L=max(ab@ab,1e-9);t=np.clip(((P-a)@ab)/L,0,1);D=P-(a+t[...,None]*ab)
        if flat is not None:
            u=A(*flat[0]);u/=np.linalg.norm(u);c=(D@u)[...,None];D=D+c*u*(1/flat[1]-1)
        s._mix(sl,(np.linalg.norm(D,axis=-1)-(ra+(rb-ra)*t)).astype(np.float32),k,op)
    def ell(s,c,r,e=(0,0,0),k=.03,op='+'):
        c,r=A(*c),A(*r);M=rot(e);q=s._loc(c,c,r.max()+k+.03)
        if q is None:return
        sl,P=q;D=(P-c)@M;k0=np.linalg.norm(D/r,axis=-1);k1=np.linalg.norm(D/(r*r),axis=-1)+1e-9;s._mix(sl,(k0*(k0-1)/k1).astype(np.float32),k,op)
    def box(s,c,r,e=(0,0,0),rd=.01,k=.01,op='+',taper=0):
        c,r=A(*c),A(*r);M=rot(e);q=s._loc(c,c,np.linalg.norm(r)+k+.03)
        if q is None:return
        sl,P=q;D=(P-c)@M
        if taper:f=1-taper*(D[...,1]/r[1]*.5+.5);D=D.copy();D[...,0]/=np.maximum(f,.05);D[...,2]/=np.maximum(f,.05)
        w=np.abs(D)-(r-rd);s._mix(sl,(np.linalg.norm(np.maximum(w,0),axis=-1)+np.minimum(w.max(-1),0)-rd).astype(np.float32),k,op)
    def chain(s,pts,rs,k=.03,op='+',flat=None):
        for i in range(len(pts)-1):s.cone(pts[i],pts[i+1],rs[i],rs[i+1],k,op,flat)
    def mesh(s):
        v,f,n,_=marching_cubes(s.d,0,spacing=(s.h,)*3);return v+s.lo,f.copy(),n
def bez(p,n=12):
    p=[A(*q) for q in p];t=np.linspace(0,1,n)[:,None]
    if len(p)==3:return list((1-t)**2*p[0]+2*t*(1-t)*p[1]+t*t*p[2])
    return list((1-t)**3*p[0]+3*t*(1-t)**2*p[1]+3*t*t*(1-t)*p[2]+t**3*p[3])
def normals(v,f):
    n=np.zeros_like(v);fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
    for i in range(3):np.add.at(n,f[:,i],fn)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
def worley(v,seed,spacing): # 표면에 흩은 점까지의 거리 F1,F2, 칸 번호
    rg=np.random.default_rng(seed);idx=rg.permutation(len(v))[:200000];pts=v[idx];keep=[];T=None
    sp=spacing if np.ndim(spacing) else np.full(len(v),spacing);S=sp[idx];grid={}
    for p,r in zip(pts,S):
        c=tuple((p//.05).astype(int));ok=True
        m=int(r//.05)+1
        for i in range(-m,m+1):
            for j in range(-m,m+1):
                for k in range(-m,m+1):
                    for q in grid.get((c[0]+i,c[1]+j,c[2]+k),()):
                        if (q[0]-p[0])**2+(q[1]-p[1])**2+(q[2]-p[2])**2<r*r:ok=False;break
                    if not ok:break
                if not ok:break
            if not ok:break
        if ok:grid.setdefault(c,[]).append(p);keep.append(p)
    K=np.array(keep);d,i=cKDTree(K).query(v,k=2);return d[:,0],d[:,1],i[:,0],len(K)
def noise3(p,seed=0): # 값 잡음
    def h(i):
        n=(i[...,0]*374761393+i[...,1]*668265263+i[...,2]*2147483647+seed*1013904223)&0xffffffff;n=((n^(n>>13))*1274126177)&0xffffffff;return((n^(n>>16))&0xffff)/65535.
    i=np.floor(p).astype(np.int64);f=p-i;f=f*f*(3-2*f);r=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):r=r+h(i+np.array([a,b,c]))*(f[...,0] if a else 1-f[...,0])*(f[...,1] if b else 1-f[...,1])*(f[...,2] if c else 1-f[...,2])
    return r
def fbm3(p,o=4,seed=0):return sum(noise3(p*2**i,seed+i)*.5**(i+1) for i in range(o))
def preview(v,n,col,em=None,W=420,H=560,yaw=0,pitch=0,cy=None,sc=None):
    from PIL import Image
    a,b=np.radians(yaw),np.radians(pitch);M=np.array([[1,0,0],[0,np.cos(b),-np.sin(b)],[0,np.sin(b),np.cos(b)]])@np.array([[np.cos(a),0,-np.sin(a)],[0,1,0],[np.sin(a),0,np.cos(a)]]);q=v@M.T;m=n@M.T
    lo,hi=q.min(0),q.max(0);sc=sc or min(W/(hi[0]-lo[0]),H/(hi[1]-lo[1]))*.92;x=((q[:,0]-(lo[0]+hi[0])/2)*sc+W/2).astype(int);y=(H/2-(q[:,1]-(lo[1]+hi[1])/2)*sc).astype(int)
    L=A(-.5,.7,.6);L/=np.linalg.norm(L);sh=np.clip(m@L,0,1)*.95+.18+.18*np.clip(m[:,1],0,1);sp=np.clip(m@((L+A(0,0,1))/np.linalg.norm(L+A(0,0,1))),0,1)**40*.35;c=col*sh[:,None]+sp[:,None]
    if em is not None:c=c+em
    im=np.full((H,W,3),.16);o=np.argsort(q[:,2]);o=o[m[o,2]>-.05]
    for dx in(0,1):
        for dy in(0,1):
            X=np.clip(x[o]+dx,0,W-1);Y=np.clip(y[o]+dy,0,H-1);im[Y,X]=c[o]
    return Image.fromarray((np.clip(im,0,1)**(1/2.2)*255).astype(np.uint8))
def sheet(v,f,col,em,out,views=((0,0),(35,8),(90,0),(180,0),(25,46),(200,46))):
    from PIL import Image
    n=normals(v,f);I=[preview(v,n,col,em,yaw=y,pitch=p) for y,p in views];im=Image.new('RGB',(I[0].width*3,I[0].height*2))
    for i,m in enumerate(I):im.paste(m,((i%3)*m.width,(i//3)*m.height))
    im.save(out,quality=90)
# 공통 뼈대 (CMU T-자세와 같은 방향)
BN=['Hips','LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase','RightUpLeg','RightLeg','RightFoot','RightToeBase','LowerBack','Spine','Spine1','Neck','Neck1','Head','LeftShoulder','LeftArm','LeftForeArm','LeftHand','RightShoulder','RightArm','RightForeArm','RightHand']
BP=[-1,0,1,2,3,0,5,6,7,0,9,10,11,12,13,11,15,16,17,11,19,20,21]
def skeleton(hip,up,lo,ft,sp1,sp2,nk,hd,sh,ar,fa,extra=()):
    LD=A(.342,-.94,0);o=[None]*23;s=lambda v:A(-v[0],v[1],v[2])
    o[1]=A(*hip);o[2]=LD*up;o[3]=LD*lo;o[4]=A(*ft);o[9]=A(0,0,0);o[10]=A(*sp1);o[11]=A(*sp2);o[12]=A(0,0,0);o[13]=A(*nk);o[14]=A(*hd);o[15]=A(0,0,0);o[16]=A(*sh);o[17]=A(ar,0,0);o[18]=A(fa,0,0)
    for l,r in((1,5),(2,6),(3,7),(4,8),(15,19),(16,20),(17,21),(18,22)):o[r]=s(o[l])
    names=list(BN);par=list(BP)
    for n,p,v in extra:names.append(n);par.append(names.index(p));o.append(A(*v))
    X=[None]*len(o);root=-(o[1][1]+o[2][1]+o[3][1])+0.;X[0]=A(0,root,0);o[0]=X[0]
    for i in range(1,len(o)):X[i]=X[par[i]]+o[i]
    return names,par,np.array(o),np.array(X)
