import numpy as np
def load(path, step=4):
    L=open(path).read().split('\n'); names=[];par=[];off=[];ch=[];stack=[];i=0;order=[]
    ends={}
    while not L[i].startswith('MOTION'):
        s=L[i].split()
        if s and s[0] in('ROOT','JOINT'): names.append(s[1]);par.append(stack[-1] if stack else -1);cur=len(names)-1
        elif s and s[0]=='End': cur=-9
        elif s and s[0]=='{': stack.append(cur)
        elif s and s[0]=='}': stack.pop()
        elif s and s[0]=='OFFSET':
            v=[float(x) for x in s[1:4]]
            if cur>=0: off.append(v)
            else: ends[stack[-2]]=v
        elif s and s[0]=='CHANNELS': ch.append(s[2:])
        i+=1
    n=int(L[i+1].split()[1]); ft=float(L[i+2].split()[2])
    D=np.array([[float(x) for x in l.split()] for l in L[i+3:i+3+n]][::step])
    R=np.zeros((len(D),len(names),3,3));P=None;c=0
    for j,cs in enumerate(ch):
        m=np.broadcast_to(np.eye(3),(len(D),3,3)).copy()
        for a in cs:
            v=D[:,c];c+=1
            if a.endswith('position'):
                if P is None:P=np.zeros((len(D),3))
                if j==0: P[:,'XYZ'.index(a[0])]=v
            else:
                k='XYZ'.index(a[0]);t=np.radians(v);q=np.broadcast_to(np.eye(3),(len(D),3,3)).copy()
                u,w=(k+1)%3,(k+2)%3;q[:,u,u]=np.cos(t);q[:,w,w]=np.cos(t);q[:,u,w]=-np.sin(t);q[:,w,u]=np.sin(t); m=m@q
        R[:,j]=m
    return dict(names=names,par=par,off=np.array(off),ends=ends,R=R,P=P,dt=ft*step)
def fk(b,off=None,root=None):
    off=b['off'] if off is None else off
    n=len(b['names']);F=len(b['R']);G=np.zeros((F,n,3,3));X=np.zeros((F,n,3))
    for j in range(n):
        p=b['par'][j]
        if p<0:G[:,j]=b['R'][:,j];X[:,j]=b['P'] if root is None else root
        else:G[:,j]=G[:,p]@b['R'][:,j];X[:,j]=X[:,p]+np.einsum('fij,j->fi',G[:,p],off[j])
    return G,X
