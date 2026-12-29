import pyarrow.parquet as pq,numpy as np,shapely,math,struct,gzip,json,sys
from shapely import STRtree
from shapely.geometry import Polygon,LineString,Point,box
LON,LAT=139.732,35.675;KX=111320*math.cos(math.radians(LAT));KZ=110950
XR,ZR=3900,2900
def tr(g):return shapely.transform(g,lambda c:np.stack([(c[:,0]-LON)*KX,-(c[:,1]-LAT)*KZ],1))
def ll(lon,lat):return((lon-LON)*KX,-(lat-LAT)*KZ)
rng=np.random.default_rng(7)
nm=lambda n:(n['primary'] if n else '') or ''
frame=box(-XR,-ZR,XR,ZR)
# roads
s=pq.read_table('../data/segment.parquet').to_pylist();G=tr(shapely.from_wkb([r['geometry'] for r in s]))
W={'motorway':16,'trunk':24,'primary':21,'secondary':17,'tertiary':11.5,'residential':6,'unclassified':7,'service':4.5,'pedestrian':8,'living_street':6}
CL={'motorway':0,'trunk':1,'primary':2,'secondary':3,'tertiary':4,'unclassified':5,'residential':6,'service':7,'pedestrian':8,'living_street':6}
roads=[];cross=[];rails=[]
def vals(x):
    o=set()
    for r in x or []:o|=set(r['values'] or [])
    return o
from shapely.ops import substring
def pieces(r,g):
    fr=(r['road_flags'] or [])+(r['rail_flags'] or []);lr=r['level_rules'] or [];cut={0.,1.}
    for q in fr+lr:
        if q['between']:cut|=set(q['between'])
    cut=sorted(cut)
    for a,b in zip(cut[:-1],cut[1:]):
        m=(a+b)/2;on=lambda q:not q['between'] or q['between'][0]<=m<=q['between'][1]
        fl=set(v for q in fr if on(q) for v in (q['values'] or []));lv=([q['value'] or 0 for q in lr if on(q)] or [0])[0]
        yield (g if len(cut)==2 else substring(g,a,b,normalized=True)),fl,lv
for r,g0 in zip(s,G):
    if g0.geom_type!='LineString' or not g0.intersects(frame):continue
    acc=[]
    for g,fl,lv in pieces(r,g0):
        if g.geom_type!='LineString' or g.length<.5 or not g.intersects(frame):continue
        rail=r['subtype']=='rail'
        if ('is_tunnel' in fl and not (rail and lv>=-1 and r['class']!='subway' and False)) or 'is_indoor' in fl or lv<0:continue
        up=lv if (lv>0 and ('is_bridge' in fl or lv>1 or not rail)) else (1 if 'is_bridge' in fl else 0)
        if rail and lv==1 and 'is_bridge' not in fl:up=1
        if acc and acc[-1][1]==up and acc[-1][0].coords[-1]==g.coords[0]:acc[-1][0]=LineString(list(acc[-1][0].coords)+list(g.coords)[1:])
        else:acc.append([g,up])
    for g,up in acc:
        if r['subtype']=='road':
            if r['subclass']=='crosswalk':cross.append(g);continue
            c=r['class']
            if c not in W or r['subclass']=='sidewalk':continue
            w=W[c]
            if r['subclass'] in('alley','driveway','parking_aisle'):w=3.6
            if r['subclass']=='link':w=min(w,7)
            roads.append([g,CL[c],w,up,nm(r['names'])])
        elif r['subtype']=='rail' and (r['class']!='subway' or up>0):
            for q in (g.intersection(frame.buffer(60)).geoms if hasattr(g.intersection(frame.buffer(60)),'geoms') else [g.intersection(frame.buffer(60))]):
                if q.geom_type=='LineString':rails.append([q,up])
print('roads',len(roads),'cross',len(cross),'rail',len(rails))
# buildings
b=pq.read_table('../data/building.parquet').to_pylist();g=tr(shapely.from_wkb([r['geometry'] for r in b]))
p=pq.read_table('../data/part.parquet').to_pylist();pg=tr(shapely.from_wkb([r['geometry'] for r in p]))
hasp={}
for r,q in zip(p,pg):
    if r['height'] or r['num_floors']:hasp.setdefault(r['building_id'],[]).append((r,q))
C={'shinjuku':ll(139.7025,35.6925),'nishi':ll(139.6935,35.6905),'shibuya':ll(139.7003,35.6595),'ginza':ll(139.7650,35.6717),'marunouchi':ll(139.7645,35.6815),'harajuku':ll(139.7065,35.6680),'akasaka':ll(139.7370,35.6735),'shimbashi':ll(139.7575,35.6665),'roppongi':ll(139.7315,35.6630),'yotsuya':ll(139.7300,35.6860)}
CR={'shinjuku':(620,1),'nishi':(520,.8),'shibuya':(560,1),'ginza':(620,1),'marunouchi':(700,.6),'harajuku':(420,.7),'akasaka':(330,.8),'shimbashi':(380,.9),'roppongi':(360,.8),'yotsuya':(300,.4)}
def comm(x,y):
    v=0
    for k,(r,m) in CR.items():
        d=math.hypot(x-C[k][0],y-C[k][1]);v=max(v,m*math.exp(-max(0,d-r*.6)**2/(2*(r*.45)**2)))
    return v
items=[]
def add(poly,h,fl,name,cls,sub,mh=0,known=True):
    if poly.geom_type=='MultiPolygon':
        for q in poly.geoms:add(q,h,fl,name,cls,sub,mh,known)
        return
    if poly.geom_type!='Polygon':return
    c=poly.centroid
    if abs(c.x)>XR or abs(c.y)>ZR:return
    q=Polygon(poly.exterior).simplify(.45)
    if not q.is_valid:q=q.buffer(0)
    if q.geom_type!='Polygon' or q.area<18:return
    q=shapely.geometry.polygon.orient(q,1.0)
    hh=h or (fl*3.75+1.5 if fl else None)
    items.append(dict(g=q,h=hh,n=name,c=cls or '',s=sub or '',mh=mh or 0))
for r,q in zip(b,g):
    if r['id'] in hasp and len(hasp[r['id']])>=1 and sum(x[1].area for x in hasp[r['id']])>.55*q.area:
        for pr,qq in hasp[r['id']]:add(qq,pr['height'],pr['num_floors'],nm(r['names']),r['class'],r['subtype'],pr['min_height'])
    else:add(q,r['height'],r['num_floors'],nm(r['names']),r['class'],r['subtype'])
N=len(items);cx=np.array([i['g'].centroid.x for i in items]);cy=np.array([i['g'].centroid.y for i in items]);A=np.array([i['g'].area for i in items])
kn=np.array([i['h'] or np.nan for i in items]);print('b',N,'known',np.isfinite(kn).sum())
from scipy.spatial import cKDTree
ok=np.isfinite(kn)&(kn>4)&(kn<120)&(A>40);T=cKDTree(np.stack([cx[ok],cy[ok]],1));hk=kn[ok]
d,ix=T.query(np.stack([cx,cy],1),k=10);wt=1/(20+d)*np.exp(-(d/220)**2)+1e-9;loc=(wt*hk[ix]).sum(1)/wt.sum(1);conf=np.clip(np.exp(-(d[:,2]/220)**2),0,1)
major=[r for r in roads if r[1] in(1,2,3) ];MT=STRtree([r[0] for r in major]);_,dm=MT.query_nearest(shapely.points(cx,cy),return_distance=True,all_matches=False)
tall=0
for i,it in enumerate(items):
    k=comm(cx[i],cy[i]);it['k']=k;a=A[i]
    if it['h'] is None:
        base=6.5 if a<55 else 7.5+ (a-55)*.035 if a<200 else 13+min(a-200,1500)*.012
        u=k*(17+min(a,900)*.02)+ (conf[i]*max(0,loc[i]-12)*.55 if a>60 else conf[i]*2)
        if dm[i]<32 and a>70:u+=11
        h=base+u*rng.uniform(.55,1.25)
        if it['c'] in('house','detached','roof','garage','shed','temple','shrine','carport','service','kiosk'):h=min(h,rng.uniform(5,8.5))
        if it['c'] in('train_station',):h=min(h,16)
        if it['s'] in('education',):h=min(h,rng.uniform(13,18))
        if a>5000:h=min(h,30)
        it['h']=float(np.clip(h,3.5,58))
    if it['h']>90:tall+=1
print('tall',tall)
# street fronts
RT=STRtree([r[0] for r in roads if r[1]!=0]);rr=[r for r in roads if r[1]!=0]
mids=[];own=[]
for i,it in enumerate(items):
    P=np.array(it['g'].exterior.coords);
    for k in range(len(P)-1):
        a,bb=P[k],P[k+1];e=bb-a;L=np.hypot(*e)
        n=np.array([e[1],-e[0]])/max(L,1e-6);m=(a+bb)/2+n*2.5;mids.append(m);own.append((i,k,L,n))
mids=np.array(mids);ii,dd=RT.query_nearest(shapely.points(mids),return_distance=True,all_matches=False)
idx=np.full(len(mids),-1);dist=np.full(len(mids),1e9);idx[ii[0]]=ii[1];dist[ii[0]]=dd
for m,(i,k,L,n),j,ds in zip(mids,own,idx,dist):
    it=items[i];it.setdefault('f',[]);f=0
    if j>=0 and L>3:
        r=rr[j]
        if ds<r[2]/2+9:
            q=r[0].interpolate(r[0].project(Point(m)));v=np.array([q.x,q.y])-m
            if np.dot(v,n)>-.1*max(ds,.1) and (ds<2 or np.dot(v,n)/max(ds,1e-3)>.5):f=2 if r[1] in(1,2,3,4,8) else 1
    it['f'].append(f)
# types:0 glass tower 1 ribbon office 2 tiled office 3 zakkyo 4 apartment 5 house 6 lowbig 7 temple
for i,it in enumerate(items):
    a,h,k,c=A[i],it['h'],it['k'],it['c'];u=rng.random()
    if c in('temple','shrine'):t=7
    elif c in('house','detached') or (h<9.5 and a<130 and k<.45):t=5
    elif c in('train_station','school','roof','stadium','sports_hall','warehouse','parking') or (h<14 and a>900):t=6
    elif h>80:t=0 if (u<.72 and k>.12) or h>150 else (4 if k<.3 else 1)
    elif c in('apartments','residential','dormitory'):t=4
    elif k>.3:
        t=3 if (a<330 and h>9 and u<.86) else (1 if u<.42 else 2 if u<.8 else 0)
    elif a>420 and h>20:t=1 if u<.3 else 2 if u<.55 else 4
    else:t=4 if u<.62 and h>9 else 2 if u<.85 else 3 if h>9 else 5
    it['t']=t
LM={'東京都庁舎 第一本庁舎':1,'東京都庁舎 第二本庁舎':2,'モード学園コクーンタワー':3,'東急歌舞伎町タワー':4,'Shibuya 109':5,'渋谷スクランブルスクエア':6,'渋谷ヒカリエ':7,'和光':8,'GINZA SIX':9,'歌舞伎座':10,'東京駅丸の内駅舎':11,'東京タワー':12,'三越銀座店':13,'国立競技場':14,'新宿住友ビルディング':15}
for it in items:it['lm']=LM.get(it['n'],0)
print([ (it['n'],round(it['h']),round(it['g'].area),round(it['mh'])) for it in items if it['lm']])
# areas
def polys(tab,flt):
    o=[]
    q=pq.read_table(f'../data/{tab}.parquet').to_pylist()
    for r in q:
        k=flt(r)
        if k is None:continue
        z=tr(shapely.from_wkb(r['geometry']))
        if not z.is_valid:z=z.buffer(0)
        z=z.intersection(frame)
        for y in (z.geoms if hasattr(z,'geoms') else [z]):
            if y.geom_type=='Polygon' and y.area>25:o.append((k,y.simplify(.8)))
    return o
areas=polys('landuse',lambda r:1 if r['subtype'] in('park','horticulture','recreation','golf') or r['class'] in('grass',) else 3 if r['subtype']=='cemetery' else 4 if r['subtype']=='pedestrian' else None)
areas+=polys('land',lambda r:2 if r['subtype']=='forest' else 1 if r['subtype'] in('grass','shrub') else None)
areas+=polys('water',lambda r:5 if r['class'] not in('spring','waterfall') else None)
trees=[]
for r in pq.read_table('../data/land.parquet').to_pylist():
    if r['subtype']!='tree':continue
    z=tr(shapely.from_wkb(r['geometry']))
    if z.geom_type=='Point':trees.append((z.x,z.y))
    elif z.geom_type=='LineString':
        for t in np.arange(4,z.length,9):q=z.interpolate(t);trees.append((q.x,q.y))
trees=[t for t in trees if abs(t[0])<XR and abs(t[1])<ZR];print('areas',len(areas),'trees',len(trees))
# dual carriageway widths
by={}
for r in roads:
    if r[1] in(1,2,3) and r[2]>8:by.setdefault(r[1],[]).append(r)
for c,l in by.items():
    T2=STRtree([r[0] for r in l])
    for r in l:
        m=r[0].interpolate(.5,normalized=True);d0=np.array(r[0].interpolate(.55,normalized=True).coords[0])-np.array(m.coords[0]);d0/=max(np.hypot(*d0),1e-6);dual=False
        for j in T2.query(m.buffer(26)):
            o=l[j]
            if o is r:continue
            t=o[0].project(m);q=o[0].interpolate(t);D=q.distance(m)
            if D<5 or D>26:continue
            q2=o[0].interpolate(min(t+3,o[0].length)) if t+3<o[0].length else o[0].interpolate(max(t-3,0));dd=np.array(q2.coords[0])-np.array(q.coords[0])
            if abs(np.dot(dd,d0))/max(np.hypot(*dd),1e-6)>.95:dual=True
        if dual:r[2]={1:12.5,2:11.5,3:9.5}[c]
# write
class B:
    def __init__(s):s.b=bytearray()
    def u8(s,v):s.b.append(int(v)&255)
    def u16(s,v):s.b+=struct.pack('<H',int(v))
    def i16(s,v):s.b+=struct.pack('<h',int(v))
    def u32(s,v):s.b+=struct.pack('<I',int(v))
    def var(s,v):
        v=int(v);v=(v<<1)^(v>>63)
        while v>127:s.b.append(v&127|128);v>>=7
        s.b.append(v)
    def path(s,P,Q=4):
        P=np.round(np.asarray(P)*Q).astype(int);s.i16(P[0][0]);s.i16(P[0][1]);l=P[0]
        for q in P[1:]:s.var(q[0]-l[0]);s.var(q[1]-l[1]);l=q
o=B();CS=256;NX=32;NZ=24
cells=[[] for _ in range(NX*NZ)]
for it,x,y in zip(items,cx,cy):cells[int((y+3072)//CS)*NX+int((x+4096)//CS)].append(it)
names=[]
for c in cells:
    o.u16(len(c))
    for it in c:
        P=np.array(it['g'].exterior.coords)[:-1]
        if len(P)>60:
            q=it['g'].simplify(1.5);q=shapely.geometry.polygon.orient(q,1.0);P=np.array(q.exterior.coords)[:-1];it['f']=(it['f']+[0]*99)[:len(P)]
        n=min(len(P),250);o.u8(n);o.u16(min(it['h'],650)*10);o.u8(min(it['mh'],255));o.u8(it['t']|(it['lm']<<4) if it['lm']<16 else it['t']);o.u8(it['k']*255)
        o.path(P[:n]);f=it['f'][:n]
        for z in range(0,n,4):o.u8(sum((v&3)<<(2*j) for j,v in enumerate(f[z:z+4])))
o.u16(len(roads))
for q,c,w,l,n in roads:
    P=np.array(q.simplify(.3).coords);P=np.clip(P,-8000,8000);o.u16(len(P));o.u8(c);o.u8(w*4);o.u8(l);o.path(P)
o.u16(len(cross))
for q in cross:P=np.clip(np.array(q.simplify(.5).coords),-8000,8000);o.u8(min(len(P),255));o.path(P[:255])
o.u16(len(rails))
for q,l in rails:P=np.clip(np.array(q.simplify(.3).coords),-8000,8000);o.u16(len(P));o.u8(l);o.path(P)
o.u16(len(areas))
for k,q in areas:
    o.u8(k);rings=[q.exterior]+[r for r in q.interiors if Polygon(r).area>20];o.u8(min(255,len(rings)))
    for r in rings[:255]:P=np.array(r.coords)[:-1];o.u16(len(P));o.path(P)
o.u16(len(trees))
for t in trees:o.i16(t[0]*4);o.i16(t[1]*4)
import os;os.makedirs('../src/assets',exist_ok=True)
z=gzip.compress(bytes(o.b),9);open('../src/assets/city.bin','wb').write(z);print(len(o.b),len(z))
import pickle;pickle.dump(dict(items=[(np.array(i['g'].exterior.coords),i['h'],i['t'],i['k'],i['f']) for i in items],roads=[(np.array(r[0].coords),r[1],r[2],r[3]) for r in roads],rails=[(np.array(r[0].coords),r[1]) for r in rails],areas=[(k,np.array(q.exterior.coords)) for k,q in areas],cross=[np.array(q.coords) for q in cross]),open('../data/city.pkl','wb'))
json.dump({k:[round(v) for v in x] for k,x in C.items()},open('../data/places.json','w'));print(C)
