"""Bake the 10 km province. Each sample stores a height in cm and road distance in quarter metres."""
import json,pathlib,math,random
import numpy as np
from scipy.ndimage import gaussian_filter,distance_transform_edt

root=pathlib.Path(__file__).resolve().parent
out=root/'built'
out.mkdir(exist_ok=True)
names="""Mourning Spire|Mirror of Snow|Old Star Keep|Candle Gorge|Kite Monastery|Crown Sluice|Sunless Furnace|Red Salt Pass|Wolf Bell|Pale Harbour
West Flint|Three Widows|Chalk Sanctuary|Pine Coffins|Twelve Oars|Cinder Palace|The Still Forge|Sunken Stair|Smokeless Kiln|Pilgrim’s End
Icefall Orchard|Slate Foundry|Crane Bastion|Sable Gate|Tin Soldiers|Hall of Hands|Ivory Granary|Bitter Gourd|Watch of Ash|Amber Fields
Cold Quarry|Silent Mill|Thunder Pine|Blue Rope Camp|The Drum Gate|Widow’s Reach|Drowned Crown|Cloud Kilns|Broken Compass|Pearl Mine
High Net|Winter Jetty|Jar of Nails|Rain Chapel|Temple of Eels|North Bank|Grey Ferry|Potter’s Wharf|Saffron Lock|Black Sands
South Chain|Tamarind Ford|Orchid Weir|Gull Rest|Silt Garden|Bridge of Vows|Flood Shrine|Long Wharf|Lotus Tower|Red Oar
The Nine Reeds|Charcoal Camp|Hollow Buddha|Leaning Pine|Teahouse Hill|Copper Steps|Copper Quarry|Old Watch|Thunder Gate|Stag Abbey
Wind Palace|Jade Stair|Bell Quarry|Cedar Pass|Orchard of Keys|Weaver’s Cut|Tanners’ Bend|The Red Loom|Sun Gate|Summer Mausoleum
High Thatch|Three Wells|Reed Garden|Fisher’s Bone|Salt Yard|Kiln of Names|Silk Market|Bronze Mound|The Last Well|Autumn Court
West Moth|Silent Flute|Low Orchard|Lacquer Pool|Votive Ring|Loom Village|Old Rice Mill|Ashen Fields|The Red Wall|Morning Gate""".splitlines()
rng=random.Random(3091)
def snap(a):return int(round(a/4)*4)
sites=[]
for r,row in enumerate(names):
 for col,s in enumerate(row.split('|')):
  px=snap(-4550+col*1004+rng.uniform(-228,228))
  pz=snap(-4510+1001*r+rng.uniform(-173,173))
  if col==5:px=[104,404,48,-416,-172,0,-404,140,380,0][r]
  if col==5:pz=[-4696,-3496,-2304,-1352,-372,404,1584,2592,3768,4560][r]
  sites.append([px,pz,s])
bridges=[snap((sites[40+i][0]+sites[50+i][0])/2) for i in range(10)]
roads=[]
def spur(a,b):
 delta=np.subtract(b,a);n=np.array([-delta[1],delta[0]])/np.linalg.norm(delta)
 return [[snap(v) for v in np.add(a,delta*t)+rng.uniform(-79,79)*n] for t in [.28,.6,.8]]
for line in [list(range(95,-1,-10))]+[list(range(90+i,-1,-10)) for i in range(10) if i!=5]+[list(range(i,i+10)) for i in range(0,100,10)]:
 path=[]
 for k,i in enumerate(line):
  b=sites[i][:2]
  if k:
   a=path[-1]
   if i==85 and line[0]==95:path.extend([[0,4380],[184,4056]])
   elif i==line[k-1]-10 and i//10==4:
    x=bridges[i%10];path.extend([[x,124],[x,-124]])
   else:path.extend(spur(a,b))
  path.append(b)
 roads.append(path)
# Protected story roads. Every stop is accessible from two road directions.
major=[95,85,75,65,55,45,35,25,15,5]
shrines=[];relics=[];foes=[];contacts=[]
for j,i in enumerate(major):
 x,z,_=sites[i]
 if j:
  path=roads[0];a=np.array(path[path.index([x,z])-1])
  off=(a-[x,z])*(56/np.linalg.norm(a-[x,z]))
  sx,sz=snap(x+off[0]),snap(z+off[1])
 else:sx,sz=x,z+88
 shrines.append([sx,sz])
 foes.append([x,z-44 if j==0 else z,[4,7,8,9,10,11,12,5,13,6][j]])
 contacts.append([sx+4,sz-4])
for r in range(10):
 for c in [1+(r*2)%3,7+r%3]:
  x,z,_=sites[r*10+c];shrines.append([x,z])
 for c in [r%2*2,6+(r%2)*2]:
  x,z,_=sites[r*10+c];relics.append([x,z])
for r in range(10):
 for j in range(4):
  i=r*10+([0,3,6,9] if r%2==0 else [1,4,7,8])[j]
  x,z,_=sites[i];foes.append([x,z-26 if [x,z] in shrines else z,[0,1,2,3,7,9,10,12][(r*3+j)%8]])
for j in range(10):
 a,b=roads[0][min(j*4,31)][:2],roads[0][min(j*4+1,32)][:2]
 if j==9:a,b=roads[0][-2:]
 foes.append([snap((a[0]+b[0])/2),snap((a[1]+b[1])/2),[0,1,7,2,3,10,12,8,9,1][j]])
foes[50][:2]=[0,4596]
# Avoid the river, stories and checkpoints when placing waylay parties.
for j,p in enumerate(foes[50:]):
 if j==0:continue
 if abs(p[1])<85 or any(math.dist(p[:2],q[:2])<60 for q in shrines+foes[:50]):
  p[:2]=roads[0][1+3*j]
print('patrol route',foes[50:],'bridges',bridges)
assert len(set(s[2] for s in sites))==len(sites)==100 and len(shrines)==30 and len(relics)==20 and len(foes)==60
assert all(abs(p[1])>26 for p in foes)
assert all(math.dist(p[:2],q[:2])>19 for i,p in enumerate(foes) for q in foes[:i])
(out/'routes.json').write_text(json.dumps(dict(sites=sites,roads=roads,shrines=shrines,relics=relics,foes=foes,bridges=bridges,contacts=contacts),ensure_ascii=False,indent=1))
n=2501
def distance(lines):
 mask=np.ones((n,n),dtype=bool)
 for line in lines:
  for a,b in zip(line,line[1:]):
   pts=np.rint(np.linspace(a,b,int(math.dist(a,b))//2+3)/4).astype(int)+1250
   mask[pts[:,1],pts[:,0]]=False
 return distance_transform_edt(mask).astype('f')*4.
rd=distance(roads+[[[0,4712],[0,4560]]]+[[[x,z-56],[x,z+88]] for x,z,_ in sites[5::10]]+[[p[:2],p[:2]] for p in shrines+relics+foes])
plaza=distance([[p[:2],p[:2]] for p in sites+shrines+relics+foes])
z,x=(np.arange(-5000,5001,4,dtype='f')[:,None],np.arange(-5000,5001,4,dtype='f')[None,:])
def smooth(a,b,t):
 f=np.clip((t-a)/(b-a),0,1);return f*f*(3-2*f)
gen=np.random.default_rng(172)
def noise(w):
 a=gaussian_filter(gen.standard_normal((n,n),dtype='f'),w/4,mode='mirror');return a/a.std()
hills=noise(220);rock=noise(86);grain=noise(23)
wild=smooth(13,132,rd)*smooth(78,184,plaza)
h=8+np.abs(z)*.022+35*hills+9*rock+50*smooth(2800,4350,-z)
h=np.maximum(3.,h)
h=h*smooth(24,245,abs(z))+2.25
h+=wild*(24+np.abs(rock)*18+grain*3.6+noise(9)*1.18+45*smooth(100,303,rd))
h+=smooth(4670,5150,np.maximum(abs(x),abs(z)))*112
# Group distant switchbacks into gently graded landings.
for px,pz,_ in sites+foes[50:]+[p+[0] for p in shrines+relics]:
 a,b=px//4+1250,pz//4+1250;sl=np.s_[b-28:b+29,a-28:a+29]
 h[sl]=h[b,a]+(h[sl]-h[b,a])*smooth(48,106,np.hypot(x[:,a-28:a+29]-px,z[b-28:b+29]-pz))
h=gaussian_filter(h,.8)
# Clamp adjacent height differences along the routes, relax the transition into slopes.
for i in range(36):
 roof=h.copy()
 for axis in (0,1):
  for side in (-1,1):
   roof=np.minimum(roof,np.roll(h,side,axis))
 h=np.minimum(h,roof+1.08+smooth(12,57,rd)*4)
h=gaussian_filter(h,.72)
h=np.minimum(h,2.25+np.maximum(abs(z)-26,0)*.27)
h*=smooth(17,87,abs(z));h+=2.25*(1.-smooth(17,87,abs(z)))
h=h*smooth(12,20,abs(z))-2.4*(1-smooth(12,20,abs(z)))
grade=np.maximum(abs(np.gradient(h,axis=1)),abs(np.gradient(h,axis=0)))/4
print('heights',h.min(),h.max(),'roads m',int(sum(math.dist(a,b) for r in roads for a,b in zip(r,r[1:]))),'steepest road',grade[(rd<5)&(abs(z)>30)].max())
raw=np.zeros((n,n,3),dtype='u1');raw[:,:,:2]=np.rint((h+3)*100).astype('<u2').view('u1').reshape(n,n,2)
raw[:,:,2]=np.minimum(255,np.rint(gaussian_filter(rd,.47)*4))
raw.tofile(out/'orun.dat')
