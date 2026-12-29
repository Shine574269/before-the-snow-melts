from PIL import Image
import json,base64,io,sys
O='/tmp/w/out/'
L=['idle']+['@r'+('%g'%(i*12.5)) for i in range(8)]+['jump','fall','fly','hang','sit','build','reach']
W=['boy','girl','beanie','dream']
def bleed(im): # keep colour under soft edges
    return im
def sheet(names,w,h,cols,q):
    R=-(-len(names)//cols); s=Image.new('RGBA',(w*cols,h*R))
    for k,n in enumerate(names):
        im=Image.open(O+n+'.png').convert('RGBA'); a=im.convert('RGBa').resize((w,h),Image.LANCZOS).convert('RGBA'); s.paste(a,(k%cols*w,k//cols*h))
    b=io.BytesIO(); s.save(b,'WEBP',quality=q,alpha_quality=90,method=6); print(s.size,len(b.getvalue()),file=sys.stderr); return b.getvalue(),s
NP=['nGuard','nGran','nBusk','nOwner','nKid','nProf','nChef','nMate1','nMate2','nTA','nTech']
side,_=sheet([f'g_{w}_{p}' for w in W for p in L],200,240,16,84)
town,ts=sheet([f't_{w}_{p}' for w in W for p in ['idle','@w0','@w25','@w50','@w75','back']]+['t_'+n for n in NP],192,288,12,84)
port,ps=sheet([f'p_{w}_{e}' for w in W for e in ['smile','happy','wink','shy','wow','glad']],360,420,6,84)
u=lambda b:"data:image/webp;base64,"+base64.b64encode(b).decode()
js="// The people of the game, rendered from the 3D figures in tools/cg/people.js (tools/cg/people_sprites/ makes this file; do not edit by hand).\n// side: seen from the side for the classic engine; town: from the front for the walk-about chapters; port: faces for the dialogue box.\nconst PEOPLE_SRC={side:'%s',\ntown:'%s',\nport:'%s'};\n"%(u(side),u(town),u(port))
open('/home/user/before-the-snow-melts/src/js/02a_people.js','w').write(js)
ts.save('/tmp/w/town.png');ps.save('/tmp/w/port.png')
