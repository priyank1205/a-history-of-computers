"""Geometry/composition review without a GPU. This is not a WebGL screenshot."""
import json,os,sys,math
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
folder=sys.argv[1];W,H=800,600
for filename in json.load(open(os.path.join(folder,'manifest.json'))):
 data=json.load(open(filename));objects=[];allv=[]
 for entry in data['objects']:
  if entry['text']:continue
  geo=data['geometries'][entry['geometry']];v=np.array(geo['p'],dtype=float).reshape(-1,3);m=np.array(entry['matrix']).reshape(4,4).T;world=v@m[:3,:3].T+m[:3,3];n=np.array(geo['n'],dtype=float).reshape(-1,3) if geo['n'] else np.zeros_like(v);normal=n@np.linalg.inv(m[:3,:3]);normal/=np.maximum(np.linalg.norm(normal,axis=1)[:,None],1e-8);idx=np.array(geo['i'] if geo['i'] else np.arange(len(v))).reshape(-1,3);mat=data['materials'][entry['material']];objects.append((world,normal,idx,mat));allv.append(world)
 pts=np.concatenate(allv);lo=pts.min(0);hi=pts.max(0);center=(lo+hi)/2;size=hi-lo;angle=.34;elev=.72 if data['id'] in ['accelerator','binary','planar','param','chip4004','slide-rule'] else .35
 direction=np.array([math.sin(angle)*math.cos(elev),math.sin(elev),math.cos(angle)*math.cos(elev)]);right=np.cross([0,1,0],direction);right/=np.linalg.norm(right);up=np.cross(direction,right);fov=math.radians(33);view=max(abs(right)@size/2/(W/H),abs(up)@size/2)*1.18;distance=view/math.tan(fov/2)+abs(direction)@size/2;eye=center+direction*distance;f=H/2/math.tan(fov/2)
 base=Image.new('RGB',(W,H),(234,238,225));shadow=Image.new('RGBA',(W,H),(0,0,0,0));s=ImageDraw.Draw(shadow);s.ellipse((W*.22,H*.73,W*.78,H*.86),fill=(42,55,31,45));shadow=shadow.filter(ImageFilter.GaussianBlur(15));base=Image.alpha_composite(base.convert('RGBA'),shadow).convert('RGB');image=np.array(base).astype(float);depth=np.full((H,W),np.inf)
 key=np.array([-.4,.8,.6]);key/=np.linalg.norm(key);fill=np.array([.7,.4,-.3]);fill/=np.linalg.norm(fill);half=(key+direction);half/=np.linalg.norm(half)
 transparent=[]
 for world,normals,triangles,mat in objects:
  relative=world-eye;z=-(relative@direction);screen=np.stack([W/2+(relative@right)*f/z,H/2-(relative@up)*f/z,z],axis=1)
  if mat['opacity']<.6:transparent.append((screen,normals,triangles,mat));continue
  def draw_triangle(ids,screen=screen,normals=normals,mat=mat,alpha=1):
   nonlocal_dummy=0
   ps=screen[ids];mn=np.maximum(np.floor(ps[:,:2].min(0)).astype(int),[0,0]);mx=np.minimum(np.ceil(ps[:,:2].max(0)).astype(int),[W-1,H-1]);
   if (mx<mn).any() or ps[:,2].min()<=.01:return
   a,b,c=ps;den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);
   if abs(den)<1e-8:return
   xs,ys=np.meshgrid(np.arange(mn[0],mx[0]+1)+.5,np.arange(mn[1],mx[1]+1)+.5);wa=((b[1]-c[1])*(xs-c[0])+(c[0]-b[0])*(ys-c[1]))/den;wb=((c[1]-a[1])*(xs-c[0])+(a[0]-c[0])*(ys-c[1]))/den;wc=1-wa-wb;zz=wa*a[2]+wb*b[2]+wc*c[2];region=depth[mn[1]:mx[1]+1,mn[0]:mx[0]+1];mask=(wa>=-.0001)&(wb>=-.0001)&(wc>=-.0001)&(zz<region)
   if not mask.any():return
   n=normals[ids].mean(0);n/=max(np.linalg.norm(n),1e-8);light=.31+.61*max(0,n@key)+.2*max(0,n@fill);spec=max(0,n@half)**(6+70*(1-mat['roughness']))*(.1+mat['metalness']*.42);color=np.array(mat['color'])*light+spec+np.array(mat['emissive'])*mat['emissiveIntensity']*.6;color=np.maximum(color,0);color=color/(color*.18+1);color=np.clip(np.where(color<=.0031308,color*12.92,1.055*color**(1/2.4)-.055)*255,0,255);pixels=image[mn[1]:mx[1]+1,mn[0]:mx[0]+1];pixels[mask]=pixels[mask]*(1-alpha)+color*alpha
   if alpha==1:region[mask]=zz[mask]
  for ids in triangles:draw_triangle(ids)
 for screen,normals,triangles,mat in transparent:
  for ids in triangles[np.argsort(-screen[triangles,2].mean(1))]:draw_triangle(ids,screen,normals,mat,mat['opacity']*.45)
 out=Image.fromarray(np.uint8(np.clip(image,0,255)));d=ImageDraw.Draw(out);d.text((24,20),data['title'],fill=(63,75,49));d.text((24,H-27),'Geometry review · CPU render',fill=(104,117,90));out.save(os.path.join(folder,data['id']+'.png'));print('MODEL_RENDERED '+data['id'],flush=True)
