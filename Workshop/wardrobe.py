import json,struct,numpy as np,ctypes
from math import sin,cos,pi
from scipy.spatial.transform import Rotation as Rot
def read(n):
 d=open('deps/'+n+'.glb','rb').read()
 l=struct.unpack('<I',d[12:16])[0]
 return json.loads(d[20:20+l]),d[l+28:]
def arr(src,idx):
 a,d=src;acc=a['accessors'][idx]; v=a['bufferViews'][acc['bufferView']]
 width={'SCALAR':1,'VEC3':3,'VEC4':4,'VEC2':2,'MAT4':16}[acc['type']]
 return np.frombuffer(d,offset=v.get('byteOffset',0)+acc.get('byteOffset',0),dtype={5121:'u1',5123:'u2',5125:'u4',5126:'f4'}[acc['componentType']],count=acc['count']*width).reshape((-1,width)).copy()
model=read('base')
a,b=model
out={'asset':{'version':'2.0','generator':'Orun / Quaternius CC0 + silk and bronze'},'scene':0,'scenes':[{'nodes':[66]}],'nodes':a['nodes'][:65]+[{'mesh':0,'skin':0,'name':'Suit'},{'name':'Rig','children':[64,65]}],'bufferViews':[],'accessors':[],'skins':a["skins"],'animations':[]}
data=bytearray()
def put(vals,typ='f4',width=0):
 vals=np.asarray(vals,dtype=typ)
 idx=len(out['accessors'])
 out['bufferViews'].append(dict(buffer=0,byteOffset=len(data),byteLength=vals.nbytes))
 data.extend(vals.tobytes());data.extend(bytes(-len(data)%4))
 width=width or (1 if len(vals.shape)==1 else vals.shape[1])
 d=dict(bufferView=idx,componentType={'f4':5126,'u4':5125,'u2':5123}[typ],count=len(vals),type={1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4',16:'MAT4'}[width])
 if width in (1,3): d.update(min=vals.reshape(-1,width).min(0).tolist(),max=vals.reshape(-1,width).max(0).tolist())
 out['accessors'].append(d)
 return idx
skin=a["skins"][0];skin["inverseBindMatrices"]=put(arr(model,skin["inverseBindMatrices"]))
p=a['meshes'][-1]['primitives'][0]
pos,norm,joints,weights=[arr(model,p["attributes"][k]).tolist() for k in ('POSITION','NORMAL','JOINTS_0','WEIGHTS_0')]
inds=arr(model,p['indices']).reshape(-1).tolist()
import sys
kind=int(sys.argv[1])
# Vertex mask identity drives the in-game fabric and bronze shader.
def pigment(v):return (v/255.,0.,0.,1.)
skincolor,robe,strip,iron,gold,hair,black,legwear,boot,eye,bead=[pigment(v) for v in range(10,231,22)]
cols=[skincolor if y>1.56 or abs(x)>.705 else (boot if y<.32 else legwear if y<1 else robe) for x,y,z in pos]
def part(j,rings,col,seg=10,axis=0):
 joint=skin['joints'].index(j)
 def point(r,k):
  y,x,z,w,h=r; t=(k+.5)*2*pi/seg
  return np.array([x+w*sin(t),y,z+h*cos(t)]) if not axis else np.array([y,x-w*sin(t),z+h*cos(t)])
 def tri(l,m,n):
  v=np.cross(m-l,n-l);v/=max(np.linalg.norm(v),1e-15)
  for o in [l,m,n]:
   inds.append(len(pos));pos.append(o.tolist());norm.append(v.tolist());joints.append([joint,0,0,0]);weights.append([1,0,0,0]);cols.append(col)
 if axis and rings[-1][0]<rings[0][0]:rings=rings[::-1]
 for i in range(len(rings)-1):
  for k in range(seg):
   l=point(rings[i],k);m=point(rings[i],k+1);n=point(rings[i+1],k+1);o=point(rings[i+1],k)
   tri(l,m,n);tri(l,n,o)
 for r,f in [(rings[0],-1),(rings[-1],1)]:
  center=(point(r,0)+point(r,seg//2))*.5
  for k in range(seg):tri(center,point(r,k),point(r,k+f))
def plate(j,x,y,z,w,h,d,c,seg=8,tilt=0):
 part(j,[(y+h*t,x+tilt*t,z,w*s,d*s) for t,s in [(-.5,.74),(-.33,1),(.33,1),(.5,.75)]],c,seg)
# Kinds: 0 Kesara, 1 Vey, 2 Sova. Ila appears in the story panels only.
# Hair cap, bun, brow, eyes and earrings.
part(0,[(1.67,0,-.061,.092,.065),(1.745,0,-.016,.105,.119),(1.793,0,-.021,.098,.11),(1.83,0,-.035,.062,.077)],hair,16)
plate(0,0,1.817 if kind!=1 else 1.68,-.119,.068,.136,.07,hair,14)
plate(0,0,1.821 if kind!=1 else 1.7,-.103,.071,.021,.073,gold,14)
for s in (-1,1):
 plate(0,s*.037,1.704,.079,.017,.008,.008,eye)
 plate(0,s*.038,1.723,.087,.03,.008,.008,hair,6,s*.022)
 plate(0,s*.093,1.67,-.018,.009,.033,.01,gold)
 plate(0,s*.083,1.718,-.016,.012,.074,.064,hair)
if kind in [0,4]:
 plate(0,0,1.607,.063,.067,.066,.047,hair,10)
 for s in [-1,1]:plate(0,s*.055,1.63,.044,.02,.062,.042,hair,8,s*.052)
elif kind in [1,3,5,7]:
 part(0,[(1.546,0,.082,.023,.035),(1.604,0,.078,.082,.07),(1.721,0,.066,.116,.096),(1.775,0,.043,.104,.089)],iron,10)
 plate(0,0,1.67,.144,.016,.194,.029,gold)
 for s in [-1,1]:
  plate(0,s*.047,1.695,.152,.035,.018,.012,black,6,s*.04)
  plate(0,s*.047,1.695,.161,.021,.007,.005,bead)
  plate(0,s*.078,1.645,.111,.012,.13,.015,gold,6,s*.054)
 for i in range(18):
  ang=i*2*pi/18
  plate(50,.185*sin(ang),1.51-.11*cos(ang),.148*cos(ang)-.018,.022,.045,.022,boot,6)
elif kind==2:
 for i in range(-11,12):
  ang=i*pi/25
  plate(0,.152*sin(ang),1.753+.232*cos(ang),-.075,.016,.043,.017,gold,6)
 plate(0,0,1.765,-.007,.114,.032,.134,gold,14)
 plate(0,0,1.737,.103,.01,.028,.007,strip)
# Overlapping front panels and contrasting borders.
part(50,[(1.223,0,0,.173,.146),(1.347,0,-.01,.217,.174),(1.465,0,-.032,.235,.175),(1.523,0,-.049,.148,.131)],robe,14)
plate(51,0,1.18,.0,.179,.211,.14,robe,14)
plate(50,0,1.358,.167,.032,.243,.016,strip,6,.23)
plate(50,0,1.359,.185,.009,.238,.006,gold,6,.23)
for i in range(3):
 plate(50,0,1.514+i*.027,-.03,.18-i*.008,.066,.159-i*.003,strip if kind==0 else robe,14)
if kind==0:
 for i in range(2):
  plate(50,-.082+i*.06,1.381,-.205,.043,.328-i*.065,.013,strip,6,.057)
if kind==2:
 for i in range(3):plate(50,0,1.337+i*.033,.173,.073-abs(i-1)*.02,.036,.015,gold)
for y in [1.002,1.073,1.107]:plate(63,0,y,-.018,.196,.044,.153,iron if y<1.09 else gold,12)
plate(63,0,1.045,.137,.058,.095,.022,gold)
plate(63,0,1.045,.16,.032,.055,.011,strip)
for s in [-1,1]:
 arm,fore,leg,shin,foot=(24,23,57,56,55) if s==1 else (48,47,62,61,60)
 for (j,x,w,rad,c) in [(arm,.258,.156,.125,iron),(arm,.231,.054,.139,gold),(arm,.281,.054,.135,iron),(arm,.326,.045,.123,gold),(arm,.399,.131,.103,robe),(arm,.444,.016,.108,strip),(fore,.513,.086,.079,boot),(fore,.591,.146,.078,iron),(fore,.536,.02,.087,gold),(fore,.656,.026,.082,gold),(fore,.681,.043,.073,black)]:
  if kind==2 and j==arm and x<.35:rad*=1.15
  part(j,[(s*(x+t*w),1.465 if j==arm else 1.45,-.064,rad*u,rad*u) for t,u in [(-.5,.77),(-.32,1),(.3,.94),(.5,.78)]],c,10,1)
 # Split robe attached to each thigh for full knee clearance.
 hem=.438 if kind==0 else .372 if kind in (1,2,4,6) else .52
 part(leg,[(hem,s*.122,-.034,.149,.174),(.645,s*.116,-.038,.151,.169),(.812,s*.114,-.04,.125,.148),(.988,s*.099,-.033,.115,.138)],robe,14)
 for j in range(3):plate(leg,s*.122,hem+.012+j*.019,-.034,.151-j*.002,.014,.178-j*.001,gold if j!=1 else strip,14)
 plate(leg,s*.124,.544,-.036,.105,.188,.119,legwear,10)
 plate(shin,s*.118,.422,-.06,.086,.20,.114,legwear)
 plate(shin,s*.126,.285,-.076,.083,.248,.103,boot)
 plate(shin,s*.126,.305,.006,.057,.236,.032,iron)
 for i in range(2):plate(shin,s*.126,.204+i*.16,-.077,.091,.022,.112,gold)
 plate(foot,s*.128,.076,-.005,.081,.152,.155,boot)
 plate(foot,s*.128,.025,-.002,.082,.044,.159,black)
# Fitted lamellae, cord, vanes and smoke-blackened bronze.
for sign in [-1,1]:
 for tier in range(4):
  for k in range(3):
   x=sign*(.042+.051*k)
   z=-.195+.012*k*k
   plate(50,x,1.265+tier*.062,z,.029,.073,.017,iron if tier!=3 else robe,6,.009*sign)
   plate(50,x,1.251+tier*.062,z-.014,.006,.009,.005,gold,6)
 for i in range(3):
  plate(50,sign*(.2+.014*i),1.475-.052*i,-.061,.089,.062,.157-i*.006,iron,10,sign*-.013)
  plate(50,sign*(.2+.014*i),1.454-.052*i,-.061,.091,.016,.159-i*.006,gold,10)
if kind in [3,5,7]:
 # Crowned ash beast, antlered spirit, and the six-spined storm eater.
 for side in [-1,1]:
  for i in range({3:1,5:2,7:3}[kind]):
   t=1.-.17*i
   width=(.284 if kind==3 else .424 if kind==5 else .23)*t
   part(0,[(1.69,.06*side,-.02-i*.076,.084,.086),(1.78,.19*side,-.03-i*.074,.064,.068),(1.8+t*.074,width*side,-.02-i*.098,.043,.048),(1.79+t*.192,width*side,.014-i*.09,.028,.035),(1.76+t*(.34 if kind!=5 else .48),width*side*.74,.088-i*.068,.001,.003)],gold if kind==5 else iron,12)
   plate(0,width*side,1.805+t*.074,-.02-i*.098,.047,.022,.052,strip,10)
   if kind==5:part(0,[(1.88,width*side,0,.041,.023),(1.93,(width+.105)*side,.071,.014,.016),(2.084,(width+.126)*side,.13,.001,.003)],gold,8)
  for i in range(4):
   q=side*(.196+i*.058)
   part(50,[(1.402,q,-.045,.084,.135),(1.543,q,-.05,.065,.084),(1.743-i*.044,q*1.47,-.093,.004,.003)],iron if i%2 else gold,9)
  plate(0,.055*side,1.703,.169,.047,.015,.012,eye,10,side*.034)
  part(0,[(1.547,side*.035,.159,.003,.002),(1.643,side*.064,.161,.012,.017)],gold,7)
  for i in range(5):
   plate(50,side*.048*(i+1),1.446-i*.093,-.244-abs(i-2)*.018,.067,.266,.022,strip,8,side*.18)
 if kind==7:
  for side in [-1,1]:
   for i in range(7):
    w=.389+i*.104
    part(50,[(.89+i*.056,side*w,-.35,.006,.006),(1.53+i*.04,side*w,-.244,.095,.05),(1.716+i*.088,side*(w+.043),-.233,.003,.004)],iron if i%2==0 else robe,8)
elif kind==4:
 # A woven traveller's hat, swept back veil and leather back scabbard.
 part(0,[(1.758,0,-.02,.344,.352),(1.786,0,-.02,.357,.361),(1.928,0,-.02,.067,.083)],boot,32)
 for k in range(6):plate(0,0,1.782+k*.024,-.02,.367-k*.049,.009,.371-k*.047,gold if k==0 else robe,28)
 plate(0,0,1.633,.087,.102,.092,.041,robe,10)
 for i in range(5):plate(50,.039*i-.12,1.327,-.235,.028,.442-.034*i,.014,strip,8,.087)
elif kind==6:
 # Caravan medic with a woven pannier.
 part(0,[(1.682,0,-.018,.137,.148),(1.78,0,-.009,.139,.157),(1.857,0,-.019,.09,.111)],strip,18)
 for i in range(7):plate(50,0,1.157+i*.046,-.255,.194,.048,.121,boot if i%2 else gold,14)
elif kind==0:
 for k in range(2):plate(50,-.066+k*.104,1.253,-.259,.038,.49-k*.079,.01,strip,8,.065)
 for i in range(5):plate(0,0,1.809+.021*i,-.096,.059-i*.003,.035,.057,hair,16)
 for i in range(3):plate(0,0,1.674+.048*i,-.131-i*.018,.045,.059,.052,hair,14)
# Scalloped lames, stitched skirts, articulated wrist guards and knotted trailing silks.
for side in [-1,1]:
 leg,fore=(57,23) if side>0 else (62,47)
 for idx in range(8):
  a=idx*.38
  for tier in range(4):
   scale=1.-.041*tier
   x=side*(.123+.145*scale*sin(a))
   z=-.035-.162*scale*cos(a)
   plate(leg,x,.814+tier*.046,z,.037,.054,.032,iron if tier%2==0 else legwear,8)
   if idx%2==0:plate(leg,x+.024*side*sin(a),.81+tier*.046,z-.024*cos(a),.006,.009,.007,gold,6)
 for i in range(5):
  part(fore,[(side*(.541+i*.026+t),1.45,-.064,.081,.081) for t in (-.004,.004)],strip if i%2 else gold,12,1)
 for k in range(7):
  f=k/7.
  part(leg,[(hem+f*.1,side*(.12+.11*f),-.185+.03*f,.013,.014),(.66,side*(.121+.115*f),-.19+.04*f,.012,.012),(.95,side*(.115+.079*f),-.164+.024*f,.009,.01)],robe if k%3 else legwear,7)
 if kind==0:
  # Wide, slightly uneven bamboo rain hat and bronze crown.
  part(0,[(1.752,0,-.035,.327,.352),(1.766,0,-.035,.344,.358),(1.844,0,-.047,.195,.201),(1.949,0,-.068,.064,.078)],legwear,44)
  for i in range(11):
   f=i/10;w=.343-.28*f
   plate(0,0,1.768+.092*f+.086*f*f,-.035-.032*f,w,.007,w+.014,gold if i in [0,9] else boot,42)
  for i in range(36):
   a=i*pi/18.
   part(0,[(1.768,.344*sin(a),-.035+.359*cos(a),.003,.003),(1.85,.19*sin(a),-.045+.21*cos(a),.004,.004),(1.95,.061*sin(a),-.068+.075*cos(a),.002,.002)],iron,5)
  plate(0,side*.165,1.658,-.114,.006,.21,.006,strip,6,.036*side)
  plate(0,side*.147,1.558,-.114,.012,.028,.012,gold)
  for k in range(6):
   p=side*(.063+.026*k)
   part(50,[(1.002+k*.043,p+.122*side,-.31,.024,.008),(1.205,p+.033*side,-.285,.024,.011),(1.467,p,-.225,.024,.013)],strip if k<5 else boot,6)
  plate(0,0,1.641,.081,.088,.095,.045,legwear,16)
if kind in (3,5,7):
 for h in range(12):
  i=h%2*2-1
  part(50,[(1.266+i*.042,i*.099,-.179,.06,.063),(1.373+h*.013,i*(.17+.018*h),-.247,.071,.072),(1.62+h*.021,i*(.23+.027*h),-.366,.005,.003)],hair if h%3 else iron,8)
a=model[0]
lib=ctypes.CDLL("deps/opt.so")
indices=np.array(inds,dtype=np.uint32);opt=indices.copy()
lib.meshopt_optimizeVertexCache(ctypes.c_void_p(opt.ctypes.data),ctypes.c_void_p(indices.ctypes.data),len(opt),len(pos))
out['meshes']=[dict(name="Shell",primitives=[dict(attributes=dict(POSITION=put(pos),NORMAL=put(norm),COLOR_0=put(cols),JOINTS_0=put(joints,'u2'),WEIGHTS_0=put(weights)),indices=put(opt,'u4'))])]
decimator=ctypes.CDLL('deps/track.so')
raw=kept=0
for src in ['motion','extra']:
 m=read(src);g=m[0]
 for an in g['animations']:
  if an['name'] not in 'A_TPose Punch_Cross Punch_Jab Melee_Hook Zombie_Scratch Zombie_Idle_Loop Idle_Talking_Loop Idle_Lantern_Loop Walk_Loop Idle_Loop Sprint_Loop Roll Hit_Head Hit_Chest Death01 Jog_Fwd_Loop Idle_FoldArms_Loop Sword_Block Sword_Dash Sword_Regular_A Sword_Regular_B Sword_Regular_C Sword_Regular_Combo Sword_Heavy_Combo Sword_Idle Sword_Attack Spell_Simple_Shoot Spell_Simple_Idle_Loop Hit_Knockback'.split():continue
  if kind!=0:continue
  if src=='extra' and an["name"]=="A_TPose":continue
  clip=dict(name=an["name"],channels=[],samplers=[]);timeline={}
  for ch in an["channels"]:
   node=ch['target']['node'];path=ch['target']['path'];s=an['samplers'][ch['sampler']]
   if path=='scale' or (path=='translation' and node!=63):continue
   v=arr(m,s['output']);times=arr(m,s['input'])
   if path=='rotation':
    rest=Rot.from_quat(a['nodes'][node].get('rotation',[0,0,0,1]))
    old=Rot.from_quat(g['nodes'][node].get('rotation',[0,0,0,1]))
    v=(rest*old.inv()*Rot.from_quat(v)).as_quat()
   else:v+=np.array(a['nodes'][node]['translation'])-g['nodes'][node]['translation']
   v=np.ascontiguousarray(v,dtype='f4');times=np.ascontiguousarray(times,dtype='f4')
   idx=np.empty(len(times),dtype='i4')
   n=decimator.compact(len(times),v.shape[1],*[ctypes.c_void_p(u.ctypes.data) for u in (times,v,idx)])
   raw+=len(times);kept+=n
   times=times[idx[:n]];v=v[idx[:n]]
   key=times.tobytes()
   if key not in timeline:timeline[key]=put(times)
   clip['channels'].append(dict(target=ch['target'],sampler=len(clip["samplers"])))
   clip['samplers'].append(dict(input=timeline[key],output=put(v)))
  out['animations'].append(clip)
out['buffers']=[dict(byteLength=len(data))]
head=json.dumps(out,separators=(',',':')).encode()
head+=b' '*(-len(head)%4)
open('built/'+['Kesara','Vey','Sova','Rahu','Nila','Thorn','Tavi','Storm'][kind]+'.glb','wb').write(struct.pack('<4sIIII',b'glTF',2,28+len(data)+len(head),len(head),0x4e4f534a)+head+struct.pack('<I4s',len(data),b'BIN\0')+data)
print(len(inds)//3,'triangles',len(pos),'vertices',raw,'keys to',kept)
