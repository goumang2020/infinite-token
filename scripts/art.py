from PIL import Image, ImageDraw
import math, random
from pathlib import Path
out=Path(__file__).resolve().parent.parent/'assets'
out.mkdir(exist_ok=True)
styles={
'science':('#112c48','#8ae5e0','#f8ae56'),
'history':('#b45c3a','#f9dbae','#73372e'),
'learning':('#d8e2ae','#224b3e','#f2a54a'),
'software':('#202324','#c3ff53','#7e8b8c'),
'creativity':('#d388ae','#542966','#f9e3a2'),
'work':('#c5d7ef','#183c7d','#dd704f'),
'life':('#f7b75d','#643c67','#fbefbd'),
'society':('#587d70','#f7efcc','#e8a365'),
'games':('#543d91','#f8a9d6','#a1e3d5'),
'futures':('#112122','#d8e8bc','#ff7849')
}
W=600
def line(d,xy,c,w=4): d.line(xy,fill=c,width=w,joint='curve')
def circle(d,x,y,r,c,w=4,fill=None): d.ellipse((x-r,y-r,x+r,y+r),outline=c,width=w,fill=fill)
for i,(name,(bg,fg,a)) in enumerate(styles.items()):
    im=Image.new('RGB',(W,W),bg);d=ImageDraw.Draw(im)
    rng=random.Random(70+i)
    if name=='science':
        for rad in range(55,240,33): circle(d,300,300,rad,fg,2)
        for r,t in [(88,0.9),(154,2.7),(220,-0.6)]:
            x=300+math.cos(t)*r;y=300+math.sin(t)*r
            circle(d,x,y,17,a,2,a)
        circle(d,300,300,38,fg,3,fg)
        for j in range(30):
            x=rng.randrange(40,560);y=rng.randrange(40,560);circle(d,x,y,1,a,1,a)
    elif name=='history':
        for j in range(7):
            x=86+j*64;top=200-int(95*math.sin(j*math.pi/6))
            d.rounded_rectangle((x,top,x+42,476),radius=20,fill=fg)
            d.rectangle((x+9,top+65,x+33,455),fill=bg)
        for y in (460,482,508):d.rectangle((55,y,550,y+12),fill=a)
        d.arc((98,50,500,402),190,350,fill=fg,width=3)
    elif name=='learning':
        for j in range(8):
            x=60+j*61;h=220+int(90*math.sin(j*.8));y=470-h
            d.rounded_rectangle((x,y,x+45,470),radius=5,fill=fg if j%3 else a)
            line(d,[(x+9,y+28),(x+36,y+28)],bg,3)
        for r in (18,40,65):circle(d,450,126,r,fg,2)
    elif name=='software':
        for j in range(9):
            for k in range(9):
                x=60+j*60;y=60+k*60
                if (j+k)%4==0:circle(d,x,y,8,fg,2,fg)
                else:circle(d,x,y,2,a,2,a)
        line(d,[(60,300),(180,300),(180,180),(420,180),(420,420),(540,420)],fg,8)
        d.rounded_rectangle((240,235,360,355),radius=15,fill=fg)
        line(d,[(270,293),(290,315),(333,270)],bg,11)
    elif name=='creativity':
        for j in range(14):
            t=j*math.pi/7;x=300+math.cos(t)*125;y=300+math.sin(t)*125
            circle(d,x,y,94,fg,3)
        circle(d,300,300,60,a,4,a)
        for t in range(0,360,45):
            x=300+math.cos(math.radians(t))*255;y=300+math.sin(math.radians(t))*255;circle(d,x,y,8,fg,2,fg)
    elif name=='work':
        for j in range(3):
            for k in range(3):
                x=91+j*144;y=90+k*144
                d.rounded_rectangle((x,y,x+114,y+114),radius=22,outline=fg,width=4,fill=a if (j+k)%4==0 else None)
                if (j+k)%4!=0:
                    for n in range(3):line(d,[(x+20,y+30+n*24),(x+82-n*10,y+30+n*24)],fg,4)
    elif name=='life':
        for j in range(7):
            r=224-j*27;d.arc((300-r,300-r,300+r,300+r),15,292,fg,width=8)
        circle(d,300,300,63,a,2,a)
        line(d,[(300,300),(300,258)],fg,7);line(d,[(300,300),(335,324)],fg,7)
    elif name=='society':
        pts=[(300,100),(470,210),(470,390),(300,500),(130,390),(130,210),(300,300)]
        for j,p in enumerate(pts):
            for k,q in enumerate(pts):
                if j<k and ((k-j)%2==1 or k==6):line(d,[p,q],a,4)
        for j,(x,y) in enumerate(pts):circle(d,x,y,41 if j==6 else 34,fg,3,fg)
    elif name=='games':
        for j in range(8):
            for k in range(8):
                x=70+j*58;y=70+k*58
                if (j+k)%2==0:d.rectangle((x,y,x+51,y+51),fill=fg)
        for x,y in [(90,90),(470,470),(90,470),(470,90),(300,300)]:
            d.polygon([(x,y-38),(x+36,y),(x,y+38),(x-36,y)],fill=a,outline=bg,width=4)
    else:
        for j in range(9):
            r=70+j*22;d.ellipse((300-r,300-r/2,300+r,300+r/2),outline=fg,width=2)
            d.ellipse((300-r/2,300-r,300+r/2,300+r),outline=fg,width=2)
        circle(d,300,300,42,a,3,a)
        for j in range(24):
            x=rng.randrange(30,570);y=rng.randrange(30,570);circle(d,x,y,2,a,1,a)
    im.save(out/(name+'.png'),optimize=True)
im=Image.new('RGB',(1024,1024),'#181b19');d=ImageDraw.Draw(im)
# two broad intersecting arcs forming a concrete infinity glyph
for c in [330,694]:
    d.ellipse((c-224,512-178,c+224,512+178),outline='#d0ff52',width=75)
d.rounded_rectangle((470,472,554,552),radius=40,fill='#d0ff52')
im.save(out/'icon.png',optimize=True)
