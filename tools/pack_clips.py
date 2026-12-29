# 사람 동작(BVH) → 30fps 지역 회전 + 골반 이동. 정면 +z, 골반 높이 1로 맞춘다
import numpy as np,json,gzip
from bvh import load,fk
from sdf import BN
from scipy.spatial.transform import Rotation as Ro
# 이름: 파일, 시작, 끝, 맞는 순간, 옵션 loop / face(정면 기준 시각) / mir / still(제자리)
C=dict(
 idle=('14_01',9.7,11.7,None,'loop'),walk=('07_01',None,None,None,'cycle'),run=('09_01',None,None,None,'cycle'),
 jab=('14_02',5.40,6.0,5.72,''),cross=('14_02',6.05,6.75,6.32,''),hook=('13_17',1.6,2.5,2.02,''),upper=('14_01',13.1,14.1,13.5,''),
 kick=('135_04',4.3,5.5,4.92,''),round=('135_07',5.8,7.1,6.5,''),fallB=('90_18',.55,1.75,None,''),upB=('140_03',1.5,6.3,None,''),upF=('139_17',None,None,None,''),pose=('54_16',.9,2.4,1.8,''),
 kIdle=('29_23',6.3,7.5,None,'loop'),kWalk=('104_03',5,9,None,'cycle'),clawL=('29_23',.9,2.75,2.3,''),clawR=('29_23',2.7,3.85,3.25,''),slam=('29_23',5.1,6.7,6.2,''),roar=('29_23',11.6,13.4,12.4,''),smash=('120_02',1.4,2.8,2.05,''),swipe=('80_49',6.2,7.5,6.9,''),bite=('54_12',14.0,15.6,14.6,''),
 nKick=('135_04',4.3,5.5,4.92,'mir'),nRound=('135_07',5.8,7.1,6.5,'mir'),nHook=('13_17',1.6,2.5,2.02,''),nCross=('14_02',6.05,6.75,6.32,'mir'))
def mir(R): # 좌우 뒤집기
    M=np.diag([-1,1,1.]);S=M@R@M;o=[]
    for n in BN:o.append(BN.index(n.replace('Left','#').replace('Right','Left').replace('#','Right')))
    return S[:,o]
def cycle(X,nm,sg=1): # 왼발이 앞으로 나온 순간 사이
    F=X[:,nm.index('LeftFoot')]-X[:,nm.index('RightFoot')];v=X[-1,0]-X[0,0];v[1]=0;v/=np.linalg.norm(v)+1e-9;s=F@v*sg;return [i for i in range(2,len(s)-2) if s[i]>s[i-1] and s[i]>=s[i+1] and s[i]>.6*s.max()]
H=[];out=[];cache={}
for nm,(fi,a,b,h,op) in C.items():
    if fi not in cache:B=load(f'../mocap/{fi}.bvh',4);cache[fi]=(B,)+fk(B)
    B,G,X=cache[fi];names=B['names'];dt=B['dt'];n=len(X);leg=np.linalg.norm(B['off'][names.index('LeftLeg')])+np.linalg.norm(B['off'][names.index('LeftFoot')]);
    if op=='cycle':
        i0,i1=(0,n) if a is None else (int(a/dt),int(b/dt));pk=[i+i0 for i in cycle(X[i0:i1],names)];
        if len(pk)<2 or nm=='run':pk=[i+i0 for i in cycle(X[i0:i1],names,-1)]
        best=min(((np.abs(B['R'][p]-B['R'][q]).mean(),p,q) for p in pk for q in pk if q>p and .5<(q-p)*dt<3.2),default=None);print(nm,'peaks',[round(p*dt,2) for p in pk],best);_,p,q=best;ia,ib=p,q
    else:ia=0 if a is None else int(a/dt);ib=n-1 if b is None else min(n-1,int(b/dt))
    idx=np.arange(ia,ib+1);R=B['R'][idx][:,[names.index(k) for k in BN]];P=B['P'][idx]/leg
    z=G[idx,0,:,2];hk=0 if h is None else min(len(idx)-1,int(h/dt)-ia)
    if op in('loop','cycle'):fw=z.mean(0)
    elif h is not None:fw=X[int(h/dt),names.index('Spine1')]*0+z[max(0,hk-6):hk+6].mean(0) if nm not in('round','nRound') else z[:4].mean(0)
    else:fw=z[0]
    EF=dict(jab='R',cross='L',hook='R',upper='R',kick='Lf',round='Rf',clawL='L',clawR='R',slam='LR',smash='LR',bite='H',nKick='Lf',nRound='Rf',nHook='R',nCross='L').get(nm)
    if EF:
        k=int(h/dt);J={'R':['RightHand'],'L':['LeftHand'],'LR':['LeftHand','RightHand'],'Lf':['LeftFoot'],'Rf':['RightFoot'],'H':['Head']}[EF];fw=np.mean([X[k,names.index(j)] for j in J],0)-X[k,0];print(nm,'reach',np.round(np.linalg.norm(fw[[0,2]])/leg,2),'hipyaw diff',round(float(np.degrees(np.arctan2(fw[0],fw[2])-np.arctan2(z[hk][0],z[hk][2]))+180)%360-180))
    if op=='cycle':fw=X[ib,0]-X[ia,0]
    if nm=='upB' or nm=='upF':fw=z[-1]
    yaw=np.arctan2(fw[0],fw[2]);Y=Ro.from_euler('y',-yaw).as_matrix();R=R.copy();R[:,0]=Y@R[:,0];P=P@Y.T;P=P-[P[0,0],0,P[0,2]]
    if op in('','mir'):P[:,0]-=np.linspace(0,1,len(P))*(P[-1,0]-P[0,0])
    if op.startswith('mir'):R=mir(R);P=P*[-1,1,1]
    q=Ro.from_matrix(R.reshape(-1,3,3)).as_quat().reshape(len(R),-1,4)
    if op in('loop','cycle'): # 끝을 처음으로 잇는다
        dr=P[-1]-P[0];k=np.linspace(0,1,len(P))[:,None];
        if op=='loop':P=P-dr*k
        else:P=np.c_[P[:,0]-dr[0]*k[:,0],P[:,1]-dr[1]*k[:,0],P[:,2]]
        m=min(len(P)//3,14)
        for i in range(m):
            w=(i+1)/m*.5*2*.5;w=.5*(3*((i+1)/m)**2-2*((i+1)/m)**3)*2*.5;j=len(P)-m+i;q0=q[0];qj=q[j];s=np.sign((q0*qj).sum(-1,keepdims=True));w=(i+1)/m;w=w*w*(3-2*w);qq=qj*(1-w)+q0*s*w;q[j]=qq/np.linalg.norm(qq,axis=-1,keepdims=True)
    for i in range(1,len(q)):s=np.sign((q[i]*q[i-1]).sum(-1,keepdims=True));s[s==0]=1;q[i]*=s
    H.append(dict(n=nm,f=len(q),dt=round(dt,5),hit=None if h is None else round(h-ia*dt,3),loop=int(op in('loop','cycle'))));out.append((q,P));print(nm,len(q),round(len(q)*dt,2),'이동',np.round(P[-1]-P[0],2),'골반',np.round(P[:,1].min(),2),np.round(P[:,1].max(),2))
j=json.dumps(dict(bones=BN,clips=H)).encode();j+=b' '*(-len(j)%4);raw=np.array([len(j)],np.uint32).tobytes()+j
for q,P in out:raw+=np.round(np.diff(np.round(q*32767).astype(int),axis=0,prepend=0)).astype(np.int16).transpose(1,2,0).tobytes()+np.round(P*4096).astype(np.int16).T.tobytes()+b'\0'*(2*(P.size%2))
z=gzip.compress(raw,9);open('../src/assets/clips.bin','wb').write(z);print(len(z)/1e3,'KB')
