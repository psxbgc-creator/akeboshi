import sys, concurrent.futures as cf, urllib.request, re, json, os
import pyarrow.parquet as pq, pyarrow.fs as fs, pyarrow as pa, pyarrow.compute as pc
B=(139.688,35.648,139.776,35.702)
REL='release/2026-12-16.0/'
kind=sys.argv[1]; path=sys.argv[2]; cols=sys.argv[3].split(',')
s3=fs.S3FileSystem(anonymous=True,region='us-west-2',proxy_options=os.environ.get('HTTPS_PROXY') or None)
keys=re.findall(r'<Key>([^<]*)',urllib.request.urlopen('https://overturemaps-us-west-2.s3.amazonaws.com/?list-type=2&prefix='+REL+path+'/').read().decode())
def job(k):
    for a in range(3):
        try:
            f=pq.ParquetFile(s3.open_input_file('overturemaps-us-west-2/'+k)); break
        except Exception as e:
            err=e
    else: return k,str(err),None
    md=f.metadata; idx=None; out=[]
    names=[md.schema.column(i).path for i in range(md.num_columns)]
    ix={n:names.index('bbox.'+n) for n in('xmin','xmax','ymin','ymax')}
    for g in range(md.num_row_groups):
        rg=md.row_group(g); s={n:rg.column(i).statistics for n,i in ix.items()}
        if any(v is None for v in s.values()) or (s['xmin'].min<=B[2] and s['xmax'].max>=B[0] and s['ymin'].min<=B[3] and s['ymax'].max>=B[1]): out.append(g)
    if not out: return k,'',None
    t=f.read_row_groups(out,columns=[c for c in cols if c in f.schema_arrow.names]+['bbox'])
    b=t['bbox'].combine_chunks()
    m=pc.and_(pc.and_(pc.less_equal(b.field('xmin'),B[2]),pc.greater_equal(b.field('xmax'),B[0])),pc.and_(pc.less_equal(b.field('ymin'),B[3]),pc.greater_equal(b.field('ymax'),B[1])))
    return k,'',t.filter(m)
ts=[]
with cf.ThreadPoolExecutor(24) as ex:
    for k,e,t in ex.map(job,keys):
        if e: print('ERR',k[-60:],e[:200])
        if t is not None and len(t): ts.append(t)
t=pa.concat_tables(ts,promote_options='permissive'); print(kind,len(t))
pq.write_table(t,f'../data/{kind}.parquet')
