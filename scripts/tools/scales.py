# Run: python3 scripts/tools/scales.py. Helper: fills every hue to a full 50–950 scale
# by interpolating in OKLab between hand-picked anchors, and writes
# src/tokens/primitive.json. Anchors are the colours the semantic tokens use.
import json, math
STEPS=[50,100,200,300,400,500,600,700,800,900,950]
A={
 'ngoc':{50:'#f4f6f0',100:'#e4e9df',200:'#d8dfd2',300:'#c5cebd',400:'#aab5a1',500:'#737e6b',600:'#576152',700:'#4b5346',800:'#2d332a',900:'#1e211b',950:'#12140f'},
 'then':{50:'#fbf6ef',100:'#f5ece1',200:'#d2c1b2',300:'#bba697',400:'#a68f80',500:'#7e665a',700:'#4a3329',800:'#2a1813',900:'#160d0a',950:'#0e0806'},
 'son':{50:'#fbf3ea',100:'#f1d6cf',300:'#f07766',400:'#e35d4b',600:'#a8231a',700:'#861a13',900:'#331310',950:'#1a0b08'},
 'vang':{50:'#fbf6e6',100:'#efe2bf',300:'#d9b25e',500:'#a8843a',700:'#7a5716',900:'#3a2a12',950:'#1a1208'},
 'lua':{50:'#f1f6ea',100:'#d6e4c6',300:'#8fc06a',700:'#3d6829',900:'#21301a',950:'#111a0c'},
 'cham':{50:'#eef3f8',100:'#d2dfe9',300:'#86b4e0',700:'#22456b',900:'#152536',950:'#0b1520'},
 'sen':{50:'#fbf1f5',100:'#f2dbe4',300:'#eb93b4',700:'#a23d66',900:'#3a1a26',950:'#1e0d14'},
 'bich':{50:'#edf6f4',100:'#cfe6e1',300:'#7cc4bb',700:'#1f5f5b',900:'#12302d',950:'#0a1a18'},
 'gach':{50:'#fcf1ea',100:'#f6dccd',300:'#f5a273',700:'#5f2a10',900:'#3b1d10',950:'#1f0f07'},
}
def to_lin(c): return c/12.92 if c<=0.04045 else ((c+0.055)/1.055)**2.4
def to_srgb(c): return 12.92*c if c<=0.0031308 else 1.055*c**(1/2.4)-0.055
def hex2oklab(h):
    r,g,b=[to_lin(int(h[i:i+2],16)/255) for i in (1,3,5)]
    l=0.4122214708*r+0.5363325363*g+0.0514459929*b; m=0.2119034982*r+0.6806995451*g+0.1073969566*b; s=0.0883024619*r+0.2817188376*g+0.6299787005*b
    l,m,s=[x**(1/3) for x in (l,m,s)]
    return (0.2104542553*l+0.7936177850*m-0.0040720468*s, 1.9779984951*l-2.4285922050*m+0.4505937099*s, 0.0259040371*l+0.7827717662*m-0.8086757660*s)
def oklab2hex(L,a,b):
    l=L+0.3963377774*a+0.2158037573*b; m=L-0.1055613458*a-0.0638541728*b; s=L-0.0894841775*a-1.2914855480*b
    l,m,s=l**3,m**3,s**3
    r=4.0767416621*l-3.3077115913*m+0.2309699292*s; g=-1.2684380046*l+2.6097574011*m-0.3413193965*s; bb=-0.0041960863*l-0.7034186147*m+1.7076147010*s
    return '#'+''.join(f'{round(max(0,min(1,to_srgb(max(0,c))))*255):02x}' for c in (r,g,bb))
def fill(anchors):
    ks=sorted(anchors); out={}
    for s in STEPS:
        if s in anchors: out[s]=anchors[s]; continue
        lo=max(k for k in ks if k<s); hi=min(k for k in ks if k>s)
        t=(STEPS.index(s)-STEPS.index(lo))/(STEPS.index(hi)-STEPS.index(lo))
        A1,A2=hex2oklab(anchors[lo]),hex2oklab(anchors[hi])
        out[s]=oklab2hex(*[x+(y-x)*t for x,y in zip(A1,A2)])
    return out
if __name__=='__main__':
    p=json.load(open('src/tokens/primitive.json'))
    for k,anch in A.items():
        sc=fill(anch); node=p['color'].get(k)
        desc=node.get('$description') if node else None
        if k=='bich': desc='Ngọc bích: jade teal. The cyan of terminal and editor themes.'
        new={"$type":"color"}
        if desc: new["$description"]=desc
        for s in STEPS:
            h=sc[s]; new[str(s)]={"$value":{"colorSpace":"srgb","components":[round(int(h[i:i+2],16)/255,4) for i in (1,3,5)],"hex":h}}
        p['color'][k]=new
    json.dump(p,open('src/tokens/primitive.json','w'),ensure_ascii=False,indent=2); open('src/tokens/primitive.json','a').write('\n')
    for k in A: print(k,' '.join(fill(A[k])[s] for s in STEPS))
