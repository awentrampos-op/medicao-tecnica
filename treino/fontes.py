import glob,io,numpy as np,cv2,pickle
from fontTools.ttLib import TTFont
from PIL import Image,ImageDraw,ImageFont
from traca import *
F={}
for f in sorted(glob.glob('f/*.woff2')):
    n=f[2:-6]
    try:
        t=TTFont(f);t.flavor=None;b=io.BytesIO();t.save(b);b.seek(0);ft=ImageFont.truetype(b,220);D=[]
        for d in '0123456789':
            im=Image.new('L',(420,460));ImageDraw.Draw(im).text((90,70),d,font=ft,fill=255);D.append(normaliza(traca(np.array(im))))
        F[n]=D
    except Exception as e: print(n,e)
pickle.dump(F,open('fontes.pkl','wb'));print(len(F))
C=44;ns=sorted(F);im=np.full((((len(ns)+2)//3)*C,3*(150+10*C)),255,np.uint8)
for i,n in enumerate(ns):
    y=i//3*C;x=i%3*(150+10*C);cv2.putText(im,n[:20],(x+2,y+26),0,.42,0,1)
    for d in range(10):
        for s in F[n][d]: cv2.polylines(im,[(s*22+[x+150+d*C+4,y+4]).astype(np.int32)],False,0,2,cv2.LINE_AA)
cv2.imwrite('folha1.png',im[:im.shape[0]//2]);cv2.imwrite('folha2.png',im[im.shape[0]//2:])
