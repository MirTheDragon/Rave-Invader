import numpy as np,base64
from PIL import Image
# colour of empty pixels is filled from the neighbours, so that edges stay clean and pack well
def fill(l,a):
    l=l.astype(float);w=(a>10).astype(float);o=l*w;m=w.copy();O=o.copy();M=m.copy()
    for s in(1,2,4,8,16,32,64,128):
        for ax in(0,1):
            O=O+np.roll(O,s,ax)*.5+np.roll(O,-s,ax)*.5;M=M+np.roll(M,s,ax)*.5+np.roll(M,-s,ax)*.5
        k=(w==0)&(M>1e-6);l[k]=(O[k]/M[k]);l[k]=np.clip(l[k],0,255)
    return l.astype(np.uint8)
p=np.fromfile('P.raw',np.uint8).reshape(2,300,3072);s=np.fromfile('S.raw',np.uint8).reshape(3,692,1024)
A=np.zeros((1292,3072),np.uint8);A[:300]=fill(p[0],p[1]);A[300:600]=p[1];A[600:1292,:1024]=fill(s[0],s[1]);A[600:1292,1024:2048]=s[1]
f=np.array(Image.fromarray(s[2]).resize((512,346),3));A[600:946,2048:2560]=f
im=Image.fromarray(A)
for q in(40,55,70):
    im.convert('RGB').save(f'a{q}.webp',quality=q,method=6);import os;print(q,os.path.getsize(f'a{q}.webp'))
im.save('atlas.png')
