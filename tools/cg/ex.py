import re,base64,glob,os
from PIL import Image,ImageDraw
import io
ims=[]
for f in sorted(glob.glob('/tmp/dl/pmndrs/package/normals/*.js')):
    s=open(f).read();b=base64.b64decode(re.search(r'base64,([^\'"`]+)',s)[1]);i=Image.open(io.BytesIO(b)).convert('RGB');n=os.path.basename(f)[:4];i.save(f'/tmp/work/cg/tex/n{n}.jpg',quality=92);t=i.resize((200,200));ImageDraw.Draw(t).text((4,4),n+str(i.size));ims.append(t)
for f in glob.glob('/tmp/dl/pmndrs/package/hdri/*.js'):
    s=open(f).read();open('/tmp/work/cg/tex/'+os.path.basename(f)[:-3],'wb').write(base64.b64decode(re.search(r'base64,([^\'"`]+)',s)[1]))
W=Image.new('RGB',(2000,600))
for k,i in enumerate(ims):W.paste(i,(k%10*200,k//10*200))
W.save('/tmp/work/n.jpg')
