import sys, struct, mmap, json
f=open(sys.argv[1],'rb'); m=mmap.mmap(f.fileno(),0,access=mmap.ACCESS_READ)
def children(a,b):
    out=[];p=a
    while p<b:
        if p+6>b: return None
        t,l=struct.unpack_from('<HI',m,p)
        if p+6+l>b: return None
        out.append((t,p+6,p+6+l)); p+=6+l
    return out
def find(a,b,t):
    return [c for c in children(a,b) or [] if c[0]==t]
root=children(0,len(m))[0]
pg=find(root[1],root[2],0x207)[0]
x=find(pg[1],pg[2],0x6d60)[0]; x=find(x[1],x[2],0x6d61)[0]
pages=[]
for t,s,e in children(x[1],x[2]):
    strs=[]; cam=None
    def walk(a,b,d=0):
        global cam
        for tt,ss,ee in children(a,b) or []:
            sub=children(ss,ee) if ee-ss>=6 else None
            if tt==0x714a:
                c=find(ss,ee,0x34bc)[0]; v={k:bytes(m[s2:e2]) for k,s2,e2 in children(c[1],c[2])}
                pages[-1]['cam']={'eye':[q*0.0254 for q in struct.unpack('<3d',v[0x34bd])],'tgt':[q*0.0254 for q in struct.unpack('<3d',v[0x34be])],'up':list(struct.unpack('<3d',v[0x34bf])),'fov':struct.unpack('<d',v[0x34c4])[0],'aspect':struct.unpack('<d',v[0x34c3])[0] if 0x34c3 in v else None,'raw':{hex(k):q.hex() for k,q in v.items() if len(q)<=8}}
            elif sub and d<6: walk(ss,ee,d+1)
            else:
                r=bytes(m[ss:ee])
                if 2<len(r)<80:
                    try:
                        s8=r.decode('utf-8')
                        if all(31<ord(ch)<0x3000 for ch in s8): strs.append((hex(tt),s8))
                    except: pass
    pages.append({'tag':hex(t)})
    walk(s,e)
    pages[-1]['strs']=strs[:6]
for p in pages:
    if 'cam' in p: print(p['strs'][:3], [round(q,2) for q in p['cam']['eye']], [round(q,2) for q in p['cam']['tgt']], round(p['cam']['fov'],2), p['cam']['aspect'], p['cam']['raw'])
json.dump(pages,open(sys.argv[2],'w'),indent=1)
