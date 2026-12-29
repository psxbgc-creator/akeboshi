# 조각한 몸 → 줄인 메시 + 뼈 무게 + 꼭짓점 색. 결과: src/assets/<이름>.bin (gzip)
import sys,json,gzip,numpy as np,fast_simplification as fs
from scipy.spatial import cKDTree
import scipy.sparse as sp
from sdf import normals
name,target=sys.argv[1],int(sys.argv[2]);D=np.load(f'../data/{name}.npz');v,f=D['v'],D['f'];n=normals(v,f)
v2,f2=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_count=target,agg=3);v2=np.asarray(v2);f2=np.asarray(f2)
KT=cKDTree(v);_,ix=KT.query(v2);_,ik=KT.query(v2,k=9);nn=n[ix];gn=normals(v2,f2);nn=nn*.75+gn*.25;nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9
flip=np.sign(np.sum(gn*n[ix]));print('orient',flip,len(v2),len(f2))
N=[str(s) for s in D['N']];P=D['P'];X=D['X'];nb=len(N)
kids={i:[j for j in range(nb) if P[j]==i] for i in range(nb)};S=[]
for j in range(nb):
    k=kids[j];a=X[j]
    if N[j]=='Hips':S+=[(j,a,X[N.index('Spine')]*.6+a*.4),(j,a,X[1]*.7+a*.3),(j,a,X[5]*.7+a*.3)]
    elif N[j] in('LowerBack','Neck'):pass
    elif N[j]=='Spine1':S+=[(j,a,X[N.index('Neck1')]),(j,a+[0,.02,0],X[N.index('LeftArm')]*.55+a*.45),(j,a+[0,.02,0],X[N.index('RightArm')]*.55+a*.45)]
    elif 'Shoulder' in N[j]:S.append((j,a*.35+X[k[0]]*.65,X[k[0]]*.93+a*.07))
    elif N[j]=='Head':S+=[(j,a,a+np.array([0,.12,.04])),(j,a,a+np.array([0,.03,.14]))]
    elif 'Hand' in N[j]:S.append((j,a,a+(a-X[P[j]])*(.4 if name!='nox' or N[j][0]=='L' else 1.7)))
    elif 'Toe' in N[j]:S.append((j,a,a+np.array([0,-.02,.08])))
    elif k:S.append((j,a,X[k[0]]))
    else:S.append((j,a,a+(a-X[P[j]])*.7))
def dist(p,a,b):ab=b-a;t=np.clip((p-a)@ab/max(ab@ab,1e-9),0,1);return np.linalg.norm(p-(a+t[:,None]*ab),axis=1)
d=np.stack([dist(v2,a,b) for _,a,b in S],1);own=np.array([s[0] for s in S]);rad=np.full(len(S),.08)
for _ in range(3):
    q=d/rad;near=q.argmin(1)
    for i in range(len(S)):
        m=near==i
        if m.sum()>20:rad[i]=np.clip(np.median(d[m,i]),.03,.22)*.5+rad[i]*.5
bone=own[(d/rad).argmin(1)]
# 좌우 다리·팔이 섞이지 않게
x=v2[:,0]
for j,s in enumerate(N):
    if s.startswith('Left') and ('Leg' in s or 'Foot' in s or 'Toe' in s):
        r=N.index('Right'+s[4:]);bone=np.where((bone==j)&(x<0),r,np.where((bone==r)&(x>0),j,bone))
W=np.zeros((len(v2),nb),np.float32);W[np.arange(len(v2)),bone]=1
e=np.concatenate([f2[:,[0,1]],f2[:,[1,2]],f2[:,[2,0]]]);e=np.concatenate([e,e[:,::-1]]);A=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(v2),)*2).tocsr();A.data[:]=1
el=np.median(np.linalg.norm(v2[e[:,0]]-v2[e[:,1]],axis=1));it=int((.050/el)**2*.9);print('edge',el,'smooth',it);it=min(it,90)
A=sp.diags(.5/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
for _ in range(it):W=.5*W+A@W
o=np.argsort(-W,axis=1)[:,:4];w=np.take_along_axis(W,o,1);w[w<.02]=0;w/=w.sum(1,keepdims=True);wi=np.round(w*255).astype(int);wi[:,0]+=255-wi.sum(1)
# 정점 순서를 삼각형 순서로(압축률)
sc=float(np.abs(v2).max()*1.001);b=lambda a,t:np.ascontiguousarray(a).astype(t).tobytes()
c8=lambda a:np.clip(np.round(a),0,255).astype(np.uint8);col=np.sqrt(np.clip(D['col'][ik].mean(1),0,1))*255;em=np.sqrt(np.clip(D['em'][ik].mean(1),0,1))*255;rm=np.stack([D['rough'][ix]*255,D['metal'][ix]*255],1)
H=dict(nv=len(v2),nf=len(f2),sc=sc,N=N,P=[int(p) for p in P],O=np.round(D['O'],5).tolist(),X=np.round(X,5).tolist(),low=[float(min(.2,np.percentile(-(v2[bone==j]-X[j])[:,1],97))) if (bone==j).sum()>5 else 0 for j in range(nb)],rad=[float(np.percentile(np.linalg.norm(v2[bone==j]-X[j],axis=1),40)) if (bone==j).sum()>5 else .03 for j in range(nb)])
ff=f2.astype(np.uint32)
h=json.dumps(H).encode();h+=b' '*(-len(h)%4)
raw=np.array([len(h)],np.uint32).tobytes()+h+ff.tobytes()+b(v2/sc*32767,np.int16)+b(np.zeros(len(v2)%2),np.int16)+b(np.c_[nn*127,np.zeros(len(v2))],np.int8)+c8(np.c_[col,rm[:,0]]).tobytes()+c8(np.c_[em,rm[:,1]]).tobytes()+o.astype(np.uint8).tobytes()+wi.astype(np.uint8).tobytes()
z=gzip.compress(raw,9);open(f'../src/assets/{name}.bin','wb').write(z);print(name,len(z)/1e3,'KB')
